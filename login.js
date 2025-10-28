// ログイン機能のJavaScript
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const passwordToggle = document.getElementById('passwordToggle');
    const passwordInput = document.getElementById('password');
    const errorModal = document.getElementById('errorModal');
    const errorMessage = document.getElementById('errorMessage');
    const loginButton = document.querySelector('.btn-login');

    // パスワード表示/非表示の切り替え
    passwordToggle.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    });

    // ログインフォームの送信処理
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // 入力値の検証
        if (!username || !password) {
            showError('ユーザー名とパスワードを入力してください。');
            return;
        }

        // ログインボタンを無効化してローディング表示
        setLoadingState(true);

        // ログイン処理（実際の認証処理をここに実装）
        authenticateUser(username, password, rememberMe);
    });

    // ユーザー認証処理
    function authenticateUser(username, password, rememberMe) {
        // デモ用の認証処理（実際の実装では適切な認証APIを呼び出し）
        setTimeout(() => {
            // デモ用の認証ロジック
            const validCredentials = [
                { username: 'admin', password: 'admin123' },
                { username: 'user', password: 'user123' },
                { username: 'demo', password: 'demo123' }
            ];

            const isValid = validCredentials.some(cred => 
                cred.username === username && cred.password === password
            );

            if (isValid) {
                // ログイン成功
                handleLoginSuccess(username, rememberMe);
            } else {
                // ログイン失敗
                setLoadingState(false);
                showError('ユーザー名またはパスワードが正しくありません。');
            }
        }, 1500); // 実際のAPI呼び出しをシミュレート
    }

    // ログイン成功時の処理
    function handleLoginSuccess(username, rememberMe) {
        // セッション情報を保存
        const sessionData = {
            username: username,
            loginTime: new Date().toISOString(),
            rememberMe: rememberMe
        };

        if (rememberMe) {
            // ローカルストレージに保存（30日間有効）
            localStorage.setItem('userSession', JSON.stringify(sessionData));
        } else {
            // セッションストレージに保存（ブラウザを閉じるまで有効）
            sessionStorage.setItem('userSession', JSON.stringify(sessionData));
        }

        // 成功メッセージを表示
        showSuccessMessage();
        
        // 常に顧客用ダッシュボードに遷移
        setTimeout(() => {
            window.location.href = 'customer-dashboard.html';
        }, 2000);
    }

    // ローディング状態の設定
    function setLoadingState(isLoading) {
        if (isLoading) {
            loginButton.disabled = true;
            loginButton.classList.add('loading');
            loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ログイン中...';
        } else {
            loginButton.disabled = false;
            loginButton.classList.remove('loading');
            loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> ログイン';
        }
    }

    // エラーメッセージの表示
    function showError(message) {
        errorMessage.textContent = message;
        errorModal.style.display = 'block';
        
        // エラーモーダルを自動で閉じる（5秒後）
        setTimeout(() => {
            closeErrorModal();
        }, 5000);
    }

    // 成功メッセージの表示
    function showSuccessMessage() {
        // 成功モーダルを作成
        const successModal = document.createElement('div');
        successModal.className = 'modal';
        successModal.style.display = 'block';
        successModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <i class="fas fa-check-circle success-icon" style="color: #28a745; font-size: 2.5rem;"></i>
                    <h3>ログイン成功</h3>
                </div>
                <div class="modal-body">
                    <p>ログインが完了しました。基本情報入力画面に移動します...</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(successModal);
        
        // 2秒後にモーダルを削除
        setTimeout(() => {
            document.body.removeChild(successModal);
        }, 2000);
    }

    // エラーモーダルを閉じる
    window.closeErrorModal = function() {
        errorModal.style.display = 'none';
    };

    // モーダル外クリックで閉じる
    errorModal.addEventListener('click', function(e) {
        if (e.target === errorModal) {
            closeErrorModal();
        }
    });

    // Enterキーでのフォーム送信
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !loginButton.disabled) {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });

    // 既存のセッションをチェック
    function checkExistingSession() {
        const sessionData = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
        
        if (sessionData) {
            try {
                const session = JSON.parse(sessionData);
                const loginTime = new Date(session.loginTime);
                const now = new Date();
                const daysDiff = (now - loginTime) / (1000 * 60 * 60 * 24);
                
                // セッションが有効な場合（30日以内）
                if (daysDiff < 30) {
                    // 自動ログイン
                    handleLoginSuccess(session.username, session.rememberMe);
                    return true;
                } else {
                    // セッション期限切れ
                    localStorage.removeItem('userSession');
                    sessionStorage.removeItem('userSession');
                }
            } catch (error) {
                console.error('セッションデータの解析に失敗しました:', error);
                localStorage.removeItem('userSession');
                sessionStorage.removeItem('userSession');
            }
        }
        
        return false;
    }

    // ページ読み込み時にセッションチェック（自動ログイン機能を無効化）
    // if (checkExistingSession()) {
    //     return; // 自動ログインが成功した場合は処理を終了
    // }

    // フォーカス管理
    const usernameInput = document.getElementById('username');
    
    // デフォルトのログイン情報を自動入力
    usernameInput.value = 'admin';
    passwordInput.value = 'admin123';
    
    usernameInput.focus();

    // 入力フィールドのバリデーション
    function validateInput(input) {
        const value = input.value.trim();
        const fieldName = input.name;
        
        if (fieldName === 'username') {
            if (value.length < 3) {
                showFieldError(input, 'ユーザー名は3文字以上で入力してください。');
                return false;
            }
        } else if (fieldName === 'password') {
            if (value.length < 6) {
                showFieldError(input, 'パスワードは6文字以上で入力してください。');
                return false;
            }
        }
        
        clearFieldError(input);
        return true;
    }

    // フィールドエラーの表示
    function showFieldError(input, message) {
        clearFieldError(input);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.color = '#dc3545';
        errorDiv.style.fontSize = '0.8rem';
        errorDiv.style.marginTop = '5px';
        
        input.parentNode.appendChild(errorDiv);
        input.style.borderColor = '#dc3545';
    }

    // フィールドエラーのクリア
    function clearFieldError(input) {
        const existingError = input.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        input.style.borderColor = '';
    }

    // リアルタイムバリデーション
    usernameInput.addEventListener('blur', function() {
        validateInput(this);
    });

    passwordInput.addEventListener('blur', function() {
        validateInput(this);
    });

    // 入力時のエラークリア
    usernameInput.addEventListener('input', function() {
        if (this.style.borderColor === 'rgb(220, 53, 69)') {
            clearFieldError(this);
        }
    });

    passwordInput.addEventListener('input', function() {
        if (this.style.borderColor === 'rgb(220, 53, 69)') {
            clearFieldError(this);
        }
    });
});
