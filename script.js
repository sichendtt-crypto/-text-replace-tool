document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const inputText = document.getElementById('inputText');
    const findText = document.getElementById('findText');
    const replaceText = document.getElementById('replaceText');
    const outputText = document.getElementById('outputText');
    
    const caseSensitive = document.getElementById('caseSensitive');
    const useRegex = document.getElementById('useRegex');
    const globalMatch = document.getElementById('globalMatch');
    
    const replaceBtn = document.getElementById('replaceBtn');
    const clearBtn = document.getElementById('clearBtn');
    const copyBtn = document.getElementById('copyBtn');
    const insertNewlineBtn = document.getElementById('insertNewlineBtn');
    const stats = document.getElementById('stats');

    // Helper to update stats
    function showStats(message, type = 'info') {
        stats.textContent = message;
        stats.style.color = type === 'error' ? '#d50000' : 'var(--secondary-text)';
    }

    // Replace Logic
    replaceBtn.addEventListener('click', () => {
        const source = inputText.value;
        const find = findText.value;
        // 将 \n 转换为实际换行符
        const replace = replaceText.value.replace(/\\n/g, '\n');

        if (!source) {
            showStats('请输入源文本', 'error');
            return;
        }

        if (!find) {
            showStats('请输入要查找的内容', 'error');
            return;
        }

        try {
            let result = '';
            let count = 0;

            if (useRegex.checked) {
                // Regex mode
                let flags = 'g'; // Default global for counting properly first usually, but let's respect the checkbox
                if (!globalMatch.checked) flags = '';
                else flags = 'g';
                
                if (!caseSensitive.checked) flags += 'i';

                const regex = new RegExp(find, flags);
                
                // Count matches first if possible or just replace
                const matches = source.match(regex);
                count = matches ? matches.length : 0;
                
                result = source.replace(regex, replace);
            } else {
                // String mode
                if (globalMatch.checked) {
                    // Global string replace
                    // Escape special regex chars if we use regex for implementation, 
                    // or use split/join, or replaceAll (modern browsers)
                    
                    // Let's use replaceAll if supported, or regex with escaping
                    if (typeof String.prototype.replaceAll === 'function' && caseSensitive.checked) {
                        // replaceAll is case sensitive by default
                        // But wait, if caseSensitive is NOT checked, we still need regex for case-insensitive string replace
                         if (!caseSensitive.checked) {
                             const escapedFind = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                             const regex = new RegExp(escapedFind, 'gi');
                             const matches = source.match(regex);
                             count = matches ? matches.length : 0;
                             result = source.replace(regex, replace);
                         } else {
                             // Exact match, global
                             // To count:
                             const escapedFind = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                             const regex = new RegExp(escapedFind, 'g');
                             const matches = source.match(regex);
                             count = matches ? matches.length : 0;
                             result = source.replaceAll(find, replace);
                         }
                    } else {
                        // Fallback to regex for older browsers or complex logic
                        const escapedFind = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        let flags = 'g';
                        if (!caseSensitive.checked) flags += 'i';
                        const regex = new RegExp(escapedFind, flags);
                        
                        const matches = source.match(regex);
                        count = matches ? matches.length : 0;
                        result = source.replace(regex, replace);
                    }
                } else {
                    // Single replace
                    if (caseSensitive.checked) {
                        result = source.replace(find, replace);
                        count = source.includes(find) ? 1 : 0;
                    } else {
                        const escapedFind = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const regex = new RegExp(escapedFind, 'i');
                        const match = source.match(regex);
                        count = match ? 1 : 0;
                        result = source.replace(regex, replace);
                    }
                }
            }

            outputText.value = result;
            showStats(`替换完成，共替换 ${count} 处`);
        } catch (e) {
            showStats(`错误: ${e.message}`, 'error');
        }
    });

    // Clear Logic
    clearBtn.addEventListener('click', () => {
        inputText.value = '';
        findText.value = '';
        replaceText.value = '';
        outputText.value = '';
        showStats('');
    });

    // Copy Logic
    copyBtn.addEventListener('click', () => {
        if (!outputText.value) {
            showStats('没有可复制的结果', 'error');
            return;
        }
        
        outputText.select();
        document.execCommand('copy'); // Fallback
        
        // Modern API
        if (navigator.clipboard) {
            navigator.clipboard.writeText(outputText.value).then(() => {
                showStats('结果已复制到剪贴板');
            }).catch(() => {
                showStats('复制失败', 'error');
            });
        } else {
             showStats('结果已复制到剪贴板');
        }
    });

    // Insert Newline Logic
    insertNewlineBtn.addEventListener('click', () => {
        const cursorPos = replaceText.selectionStart;
        const textBefore = replaceText.value.substring(0, cursorPos);
        const textAfter = replaceText.value.substring(cursorPos);
        replaceText.value = textBefore + '\\n' + textAfter;
        replaceText.focus();
        replaceText.setSelectionRange(cursorPos + 2, cursorPos + 2);
        showStats('已插入换行符 \\n');
    });
});
