<section>
    <header>
        <h2 class="text-lg font-medium text-gray-900">
            {{ __('Passkey Authentication') }}
        </h2>

        <p class="mt-1 text-sm text-gray-600">
            {{ __('Manage your passkeys for secure, passwordless authentication.') }}
        </p>
    </header>

    <div class="mt-6 space-y-4">
        <!-- Register New Passkey Button -->
        <div>
            <button type="button" id="register-passkey-btn" class="inline-flex items-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 focus:bg-indigo-700 active:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150">
                🔑 {{ __('Register New Passkey') }}
            </button>
        </div>

        <!-- List of Registered Passkeys -->
        <div class="mt-4">
            <h3 class="text-md font-medium text-gray-900 mb-3">{{ __('Your Passkeys') }}</h3>
            <div id="passkey-list" class="space-y-2">
                @forelse($user->webAuthnCredentials as $credential)
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <div>
                            <p class="text-sm font-medium text-gray-900">{{ $credential->alias ?? 'Passkey' }}</p>
                            <p class="text-xs text-gray-500">Added {{ $credential->created_at->diffForHumans() }}</p>
                        </div>
                        <form method="POST" action="{{ route('webauthn.register') }}" class="inline">
                            @csrf
                            @method('DELETE')
                            <input type="hidden" name="id" value="{{ $credential->id }}">
                            <button type="submit" class="text-red-600 hover:text-red-900 text-sm">
                                {{ __('Remove') }}
                            </button>
                        </form>
                    </div>
                @empty
                    <p class="text-sm text-gray-600">{{ __('No passkeys registered yet. Register a passkey above to enable passwordless login.') }}</p>
                @endforelse
            </div>
        </div>

        <!-- Status Messages -->
        <div id="passkey-status" class="hidden mt-4 p-3 rounded-md"></div>
    </div>
</section>
