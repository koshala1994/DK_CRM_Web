<?php

namespace App\Http\Controllers;

use App\Models\MessageTemplate;
use Illuminate\Http\Request;

class MessageTemplateController extends Controller
{
    private function rules(): array
    {
        return [
            'name'      => 'required|string|max:80',
            'body'      => 'required|string|max:640',
            'type'      => 'required|in:general,birthday',
            'audience'  => 'required|in:all,birthday_today,group',
            'is_active' => 'boolean',
        ];
    }

    public function index() { return MessageTemplate::orderBy('type')->orderBy('name')->get(); }

    public function store(Request $r)
    {
        $data = $r->validate($this->rules());
        if ($data['type'] === 'birthday') $data['audience'] = 'birthday_today';
        return response()->json(MessageTemplate::create($data + ['created_by' => auth()->id()]), 201);
    }

    public function update(Request $r, MessageTemplate $template)
    {
        $data = $r->validate($this->rules());
        if ($data['type'] === 'birthday') $data['audience'] = 'birthday_today';
        $template->update($data);
        return $template;
    }

    public function destroy(MessageTemplate $template)
    {
        $template->delete();
        return response()->noContent();
    }
}