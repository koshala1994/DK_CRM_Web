<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Location;
use App\Models\SupportTicket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class SupportTicketController extends Controller
{
    private function client()
    {
        return Http::withToken(config('services.support.key'))->acceptJson()->timeout(20);
    }

    // Support site eke CRM walata thiyena wenama prefix eka: /api/client/...
    private function url(string $path): string
    {
        return rtrim(config('services.support.url'), '/') . '/api/client' . $path;
    }

    private function mapStatus(?string $s): string
    {
        $s = strtolower((string) $s);
        if (str_contains($s, 'resolv') || str_contains($s, 'clos') || str_contains($s, 'done')) return 'resolved';
        if (str_contains($s, 'progress') || str_contains($s, 'claim') || str_contains($s, 'assign') || str_contains($s, 'work')) return 'in_progress';
        return 'open';
    }

    private function owned(Request $request, SupportTicket $ticket): void
    {
        abort_unless($request->user(), 401, 'Login wenna ona');
        abort_unless($ticket->created_by === $request->user()->id, 403);
    }

    private function fail($res, string $fallback)
    {
        return response()->json([
            'message' => $fallback . ' (' . $res->status() . '): ' . ($res->json('message') ?? Str::limit($res->body(), 200)),
        ], 502);
    }

    public function index(Request $request)
    {
        $tickets = SupportTicket::where('created_by', $request->user()->id)->latest()->get();

        $pending = $tickets->where('status', '!=', 'resolved')->whereNotNull('remote_ref');
        if ($pending->isNotEmpty()) {
            try {
                $res = $this->client()->get($this->url('/tickets/status'), ['refs' => $pending->pluck('remote_ref')->values()->all()]);
                if ($res->ok()) {
                    foreach ($res->json() as $ref => $status) {
                        SupportTicket::where('remote_ref', (string) $ref)->update(['status' => $this->mapStatus($status)]);
                    }
                    $tickets = SupportTicket::where('created_by', $request->user()->id)->latest()->get();
                }
            } catch (\Throwable $e) { /* support site down nam local status eka penwanawa */ }
        }

        return $tickets;
    }

    public function store(Request $request)
    {
        // kalin job eke feedback nodunnam aluth request ekak yawanna ba (server side)
        abort_if(
            SupportTicket::where('created_by', $request->user()->id)->where('status', 'resolved')->whereNull('rating')->exists(),
            422,
            'Kalin job eke feedback ekak denna, aluth request ekak yawanna kalin.'
        );

        $data = $request->validate([
            'location_id' => 'required|exists:locations,id',
            'message'     => 'required_without:audio|nullable|string|max:5000',
            'audio'       => 'required_without:message|nullable|file|mimetypes:audio/webm,video/webm,audio/ogg,audio/mpeg,audio/mp4,audio/wav|max:10240',
        ]);

        $company  = Company::first();
        $location = Location::find($data['location_id']);
        $user     = $request->user();

        $req = $this->client();
        if ($request->hasFile('audio')) {
            $f = $request->file('audio');
            $req = $req->attach('audio', file_get_contents($f->getRealPath()), 'voice.' . ($f->extension() ?: 'webm'));
        }

        try {
            $res = $req->post($this->url('/tickets'), [
                'company_name'     => $company?->name,
                'contact_no'       => $company?->contact_no,
                'location'         => trim($location?->name . ($location?->address ? ' - ' . $location->address : '')),
                'issue'            => $data['message'] ?? 'Voice message',
                'location_name'    => $location?->name,
                'location_address' => $location?->address,
                'sent_by_name'     => $user->name,
                'sent_by_email'    => $user->email,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Support site ekata connect wune na. Passe nawatha try karanna.'], 502);
        }

        if (!$res->successful()) return $this->fail($res, 'Support site eka reject kala');

        return SupportTicket::create([
            'remote_ref'  => (string) $res->json('ref'),
            'created_by'  => $user->id,
            'location_id' => $data['location_id'],
            'message'     => $data['message'] ?? null,
            'has_audio'   => $request->hasFile('audio'),
            'status'      => $this->mapStatus($res->json('status')),
        ]);
    }

    public function feedback(Request $request, SupportTicket $ticket)
    {
        $this->owned($request, $ticket);
        abort_unless($ticket->status === 'resolved', 422, 'Resolved nowana ticket ekata feedback denna ba.');

        $data = $request->validate([
            'rating'  => 'required|integer|between:1,5',
            'comment' => 'required|string|min:3|max:2000',
        ]);

        try {
            $res = $this->client()->post($this->url("/tickets/{$ticket->remote_ref}/feedback"), [
                'rating' => $data['rating'], 'comment' => $data['comment'], 'by' => $request->user()->name,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Support site ekata connect wune na. Passe nawatha try karanna.'], 502);
        }

        if (!$res->successful()) return $this->fail($res, 'Feedback eka Support site eka accept kale na');

        $ticket->update(['rating' => $data['rating'], 'feedback' => $data['comment']]);

        return $ticket;
    }

    public function messages(Request $request, SupportTicket $ticket)
    {
        $this->owned($request, $ticket);

        try {
            $res = $this->client()->get($this->url("/tickets/{$ticket->remote_ref}/messages"), [
                'after' => (int) $request->query('after', 0),
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Support site ekata connect wune na.'], 502);
        }

        if (!$res->successful()) return $this->fail($res, 'Messages load wune na');

        $data = $res->json();
        if (isset($data['status'])) {
            $mapped = $this->mapStatus($data['status']);
            $data['status'] = $mapped;
            if ($mapped !== $ticket->status) $ticket->update(['status' => $mapped]);
        }

        return $data;
    }

    public function sendMessage(Request $request, SupportTicket $ticket)
    {
        $this->owned($request, $ticket);

        $data = $request->validate([
            'message' => 'required_without:audio|nullable|string|max:5000',
            'audio'   => 'required_without:message|nullable|file|mimetypes:audio/webm,video/webm,audio/ogg,audio/mpeg,audio/mp4,audio/wav|max:10240',
        ]);

        $req = $this->client();
        if ($request->hasFile('audio')) {
            $f = $request->file('audio');
            $req = $req->attach('audio', file_get_contents($f->getRealPath()), 'voice.' . ($f->extension() ?: 'webm'));
        }

        try {
            $res = $req->post($this->url("/tickets/{$ticket->remote_ref}/messages"), [
                'message'      => $data['message'] ?? null,
                'sent_by_name' => $request->user()->name,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Support site ekata connect wune na.'], 502);
        }

        if (!$res->successful()) return $this->fail($res, 'Yawanna bari una');

        return $res->json();
    }
}