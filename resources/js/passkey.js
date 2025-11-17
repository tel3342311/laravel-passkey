// Helper functions to convert between ArrayBuffer and Base64
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function base64ToArrayBuffer(base64) {
    const binary_string = atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
}

function parseServerOptions(options) {
    const publicKey = { ...options };

    if (publicKey.challenge) {
        publicKey.challenge = base64ToArrayBuffer(publicKey.challenge);
    }

    if (publicKey.user && publicKey.user.id) {
        publicKey.user.id = base64ToArrayBuffer(publicKey.user.id);
    }

    if (publicKey.allowCredentials) {
        publicKey.allowCredentials = publicKey.allowCredentials.map(cred => ({
            ...cred,
            id: base64ToArrayBuffer(cred.id)
        }));
    }

    if (publicKey.excludeCredentials) {
        publicKey.excludeCredentials = publicKey.excludeCredentials.map(cred => ({
            ...cred,
            id: base64ToArrayBuffer(cred.id)
        }));
    }

    return publicKey;
}

function parseClientCredentials(credentials) {
    const response = {
        id: credentials.id,
        type: credentials.type,
        rawId: arrayBufferToBase64(credentials.rawId),
        response: {}
    };

    if (credentials.response.clientDataJSON) {
        response.response.clientDataJSON = arrayBufferToBase64(credentials.response.clientDataJSON);
    }

    if (credentials.response.attestationObject) {
        response.response.attestationObject = arrayBufferToBase64(credentials.response.attestationObject);
    }

    if (credentials.response.authenticatorData) {
        response.response.authenticatorData = arrayBufferToBase64(credentials.response.authenticatorData);
    }

    if (credentials.response.signature) {
        response.response.signature = arrayBufferToBase64(credentials.response.signature);
    }

    if (credentials.response.userHandle) {
        response.response.userHandle = arrayBufferToBase64(credentials.response.userHandle);
    }

    return response;
}

// Passkey Registration
document.addEventListener('DOMContentLoaded', function() {
    const registerBtn = document.getElementById('register-passkey-btn');

    if (registerBtn) {
        registerBtn.addEventListener('click', async function() {
            try {
                registerBtn.disabled = true;
                registerBtn.textContent = 'Registering...';

                // Request registration options from server
                const optionsResponse = await fetch('/webauthn/register/options', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Accept': 'application/json'
                    }
                });

                if (!optionsResponse.ok) {
                    throw new Error('Failed to get registration options');
                }

                const options = await optionsResponse.json();
                const publicKey = parseServerOptions(options.publicKey || options);

                // Create credentials using WebAuthn API
                const credentials = await navigator.credentials.create({ publicKey });
                const credentialData = parseClientCredentials(credentials);

                // Send the credentials to the server
                const registerResponse = await fetch('/webauthn/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(credentialData)
                });

                if (registerResponse.ok) {
                    showStatus('Passkey registered successfully!', 'success');
                    setTimeout(() => window.location.reload(), 1500);
                } else {
                    const error = await registerResponse.json();
                    throw new Error(error.message || 'Failed to register passkey');
                }

            } catch (error) {
                console.error('Registration error:', error);
                showStatus('Failed to register passkey: ' + error.message, 'error');
            } finally {
                registerBtn.disabled = false;
                registerBtn.innerHTML = '🔑 Register New Passkey';
            }
        });
    }

    // Passkey Login
    const loginBtn = document.getElementById('passkey-login-btn');

    if (loginBtn) {
        loginBtn.addEventListener('click', async function() {
            try {
                loginBtn.disabled = true;
                loginBtn.textContent = 'Authenticating...';

                // Request authentication options from server
                const optionsResponse = await fetch('/webauthn/login/options', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Accept': 'application/json'
                    }
                });

                if (!optionsResponse.ok) {
                    throw new Error('Failed to get login options');
                }

                const options = await optionsResponse.json();
                const publicKey = parseServerOptions(options.publicKey || options);

                // Get credentials using WebAuthn API
                const assertion = await navigator.credentials.get({ publicKey });
                const assertionData = parseClientCredentials(assertion);

                // Send the assertion to the server
                const loginResponse = await fetch('/webauthn/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(assertionData)
                });

                if (loginResponse.ok) {
                    // Redirect to dashboard on successful login
                    window.location.href = '/dashboard';
                } else {
                    const error = await loginResponse.json();
                    throw new Error(error.message || 'Authentication failed');
                }

            } catch (error) {
                console.error('Login error:', error);
                alert('Failed to login with passkey: ' + error.message);
            } finally {
                loginBtn.disabled = false;
                loginBtn.innerHTML = '🔑 Login with Passkey';
            }
        });
    }
});

function showStatus(message, type) {
    const statusDiv = document.getElementById('passkey-status');
    if (statusDiv) {
        statusDiv.textContent = message;
        statusDiv.className = type === 'success'
            ? 'mt-4 p-3 rounded-md bg-green-50 text-green-800'
            : 'mt-4 p-3 rounded-md bg-red-50 text-red-800';
        statusDiv.classList.remove('hidden');

        setTimeout(() => {
            statusDiv.classList.add('hidden');
        }, 5000);
    }
}
