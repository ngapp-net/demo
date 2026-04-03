(() => {
    var prefix = document.currentScript.getAttribute('prefix') || 'ngapp-';
    var root = document.currentScript.src.split('/');
    root.pop();
    root.pop();
    root = root.join('/') + '/';
    class DonateComponent extends HTMLElement {
        constructor() {
            super();
            this.attachShadow({ mode: 'open' });
            this.shadowRoot.innerHTML = `
            <style>
                .donate {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.5);
                    z-index: 9999;
                    color: #000000;
                }
                .content {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background-color: white;
                    padding: 20px;
                    border-radius: 5px;
                    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
                }
                .close-btn {
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    font-size: 20px;
                    cursor: pointer;
                }
                .close-btn:hover {
                    color: #ff0000;
                }
                .close-btn:active {
                    transform: scale(0.95);
                }
                .close-btn:disabled {
                    cursor: not-allowed;
                }
                .title {
                    font-size: 20px;
                    font-weight: bold;
                    text-align: center;
                }
                .donate-img {
                    text-align: center;
                }
                .donate-img img {
                    max-width: auto;
                    width: 200px;
                }
                .desc {
                    font-size: 16px;
                    text-align: center;
                }
                .donate-btn {
                    font-size: 20px;
                    cursor: pointer;
                    border: none;
                    background-color: blue;
                    color: #ffffff;
                    padding: 10px 20px;
                    border-radius: 5px;
                    text-align: center;
                }
                .donate-btn:hover {
                    background-color: #007bff;
                    color: #ffffff;
                }
                .donate-btn:active {
                    transform: scale(0.95);
                }
                .donate-btn:disabled {
                    cursor: not-allowed;
                }
            </style>
            <div class="donate">
                <div class="content">
                    <div class="close-btn">&times;</div>
                    <div class="title">捐赠</div>
                    <div class="donate-img">
                        <img src="${root}images/donate.png" alt="捐赠">
                    </div>
                    <div class="desc">请使用微信扫码捐赠</div>
                </div>
            </div>
        `;
        }

        connectedCallback() {
            this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => {
                this.close();
            });
        }

        close() {
            this.shadowRoot.querySelector('.donate').style.display = 'none';
            this.remove();
        }

    }

    customElements.define(prefix + 'donate', DonateComponent);
})();
