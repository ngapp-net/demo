document.addEventListener('DOMContentLoaded', function () {
    const directoryInput = document.getElementById('directoryInput');
    const directoryInfo = document.getElementById('directoryInfo');
    const entrySelect = document.getElementById('entrySelect');
    const generateBtn = document.getElementById('generateBtn');
    const status = document.getElementById('status');

    let files = [];
    let selectedEntry = '';

    // 处理目录选择
    directoryInput.addEventListener('change', function (e) {
        files = Array.from(e.target.files);
        directoryInfo.textContent = `已选择 ${files.length} 个文件`;

        // 过滤出HTML文件作为入口选项
        const htmlFiles = files.filter(file => file.name.endsWith('.html'));

        // 清空并填充入口选择下拉框
        entrySelect.innerHTML = '';
        selectedEntry = '';
        if (htmlFiles.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = '未找到HTML文件';
            entrySelect.appendChild(option);
        } else {
            htmlFiles.forEach(file => {
                const option = document.createElement('option');
                option.value = file.name;
                option.textContent = file.name;
                entrySelect.appendChild(option);
                if (!selectedEntry) {
                    selectedEntry = file.name;
                }
            });
        }
    });

    // 处理入口文件选择
    entrySelect.addEventListener('change', function (e) {
        selectedEntry = e.target.value;
    });

    // 处理生成按钮点击
    generateBtn.addEventListener('click', async function () {
        if (!selectedEntry) {
            showStatus('请选择入口页面', 'error');
            return;
        }

        showStatus('正在生成...', 'success');

        try {
            // 获取配置选项
            const options = {
                css: {
                    minify: document.getElementById('cssMinify').checked
                },
                js: {
                    minify: document.getElementById('jsMinify').checked,
                    obfuscate: document.getElementById('jsObfuscate').checked
                },
                images: {
                    base64: document.getElementById('imagesBase64').checked
                }
            };

            // 找到入口HTML文件
            const entryFile = files.find(file => file.name === selectedEntry);
            if (!entryFile) {
                throw new Error('未找到入口文件');
            }

            // 读取入口HTML文件内容
            const htmlContent = await readFileAsText(entryFile);

            // 解析HTML并处理资源
            const processedHtml = await processHtml(htmlContent, files, options);

            // 生成并下载文件
            await downloadFile(processedHtml, 'output.html');

            showStatus('生成成功！', 'success');
        } catch (error) {
            showStatus(`错误: ${error.message}`, 'error');
            console.error('生成失败:', error);
        }
    });

    // 读取文件为文本
    function readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsText(file);
        });
    }

    // 读取文件为base64
    function readFileAsBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsDataURL(file);
        });
    }

    // 处理HTML
    async function processHtml(htmlContent, files, options) {
        // 创建DOM解析器
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlContent, 'text/html');

        // 处理CSS
        await processCSS(doc, files, options.css, options.images);

        // 处理JS
        await processJS(doc, files, options.js);

        // 处理图片
        await processImages(doc, files, options.images);

        // 返回处理后的HTML
        return doc.documentElement.outerHTML;
    }

    // 处理CSS
    async function processCSS(doc, files, cssOptions, imagesOptions) {
        const linkTags = doc.querySelectorAll('link[rel="stylesheet"]');

        for (const linkTag of linkTags) {
            const href = linkTag.getAttribute('href');
            if (href) {
                const cssFile = files.find(file => file.name === href.split('/').pop());
                if (cssFile) {
                    let cssContent = await readFileAsText(cssFile);

                    // 处理CSS中的图片
                    if (imagesOptions && imagesOptions.base64) {
                        cssContent = await processCSSImages(cssContent, files);
                    }

                    // 压缩CSS
                    if (cssOptions.minify) {
                        cssContent = minifyCSS(cssContent);
                    }

                    // 创建style标签
                    const styleTag = doc.createElement('style');
                    styleTag.textContent = cssContent;

                    // 替换link标签
                    linkTag.parentNode.replaceChild(styleTag, linkTag);
                }
            }
        }
    }

    // 处理CSS中的图片
    async function processCSSImages(cssContent, files) {
        const urlRegex = /url\(['"]?([^'")]+)['"]?\)/g;
        const matches = [...cssContent.matchAll(urlRegex)];

        for (const match of matches) {
            const originalUrl = match[1];
            const imageUrl = originalUrl.split('/').pop();

            if (!imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
                const imageFile = files.find(file => file.name === imageUrl);
                if (imageFile) {
                    const base64 = await readFileAsBase64(imageFile);
                    cssContent = cssContent.replace(match[0], `url(${base64})`);
                }
            }
        }

        return cssContent;
    }

    // 处理JS
    async function processJS(doc, files, jsOptions) {
        const scriptTags = doc.querySelectorAll('script[src]');

        for (const scriptTag of scriptTags) {
            const src = scriptTag.getAttribute('src');
            if (src) {
                const jsFile = files.find(file => file.name === src.split('/').pop());
                if (jsFile) {
                    let jsContent = await readFileAsText(jsFile);

                    // 使用Terser处理JS
                    if (jsOptions.minify || jsOptions.obfuscate) {
                        try {
                            const result = await Terser.minify(jsContent, {
                                compress: {
                                    drop_console: false,
                                    dead_code: true,
                                    unused: true,
                                    conditionals: true,
                                    evaluate: true,
                                    booleans: true,
                                    loops: true,
                                    hoist_funs: true,
                                    keep_fargs: false,
                                    hoist_vars: false,
                                    if_return: true,
                                    join_vars: true,
                                    side_effects: true
                                },
                                mangle: jsOptions.obfuscate ? {
                                    properties: jsOptions.obfuscate
                                } : false,
                                output: {
                                    beautify: !jsOptions.minify,
                                    comments: false
                                }
                            });

                            if (result.error) {
                                console.error('Terser error:', result.error);
                                throw new Error('JS处理失败: ' + result.error.message);
                            }

                            jsContent = result.code;
                        } catch (error) {
                            console.error('Terser处理失败:', error);
                            throw new Error('JS处理失败: ' + error.message);
                        }
                    }

                    // 创建内联script标签
                    const newScriptTag = doc.createElement('script');
                    newScriptTag.textContent = jsContent;

                    // 替换script标签
                    scriptTag.parentNode.replaceChild(newScriptTag, scriptTag);
                }
            }
        }
    }

    // 处理图片
    async function processImages(doc, files, imagesOptions) {
        if (!imagesOptions.base64) return;

        const imgTags = doc.querySelectorAll('img[src]');

        for (const imgTag of imgTags) {
            const src = imgTag.getAttribute('src');
            if (src && !src.startsWith('http')) {
                const imgFile = files.find(file => file.name === src.split('/').pop());
                if (imgFile) {
                    const base64 = await readFileAsBase64(imgFile);
                    imgTag.setAttribute('src', base64);
                }
            }
        }
    }

    // 简单的CSS压缩
    function minifyCSS(css) {
        return css
            .replace(/\s+/g, ' ')
            .replace(/\s*{\s*/g, '{')
            .replace(/\s*}\s*/g, '}')
            .replace(/\s*;\s*/g, ';')
            .replace(/\s*:\s*/g, ':')
            .trim();
    }

    // 下载文件 - 使用Web File System API
    async function downloadFile(content, filename) {
        try {
            if ('showSaveFilePicker' in window) {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: filename,
                    types: [{
                        description: 'HTML文件',
                        accept: {
                            'text/html': ['.html']
                        }
                    }]
                });

                const writable = await fileHandle.createWritable();
                await writable.write(content);
                await writable.close();
            } else {
                const blob = new Blob([content], { type: 'text/html' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                throw error;
            }
        }
    }

    // 显示状态
    function showStatus(message, type) {
        status.textContent = message;
        status.className = type;
    }
});