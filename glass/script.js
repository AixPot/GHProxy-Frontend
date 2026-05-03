const githubForm = document.getElementById('github-form');
const githubLinkInput = document.getElementById('githubLinkInput');
const formattedLinkOutput = document.getElementById('formattedLinkOutput');
const output = document.getElementById('output');
const copyButton = document.getElementById('copyButton');
const openButton = document.getElementById('openButton');
const toastEl = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

let toastTimer = null;

function showToast(message) {
    if (toastTimer) {
        clearTimeout(toastTimer);
    }
    toastMessage.textContent = message;
    toastEl.classList.add('glass-toast--visible');
    toastTimer = setTimeout(function () {
        toastEl.classList.remove('glass-toast--visible');
        toastTimer = null;
    }, 3000);
}

function formatGithubLink(githubLink) {
    var currentHost = window.location.host;
    var formattedLink = "";

    if (githubLink.startsWith("https://github.com/") || githubLink.startsWith("http://github.com/")) {
        formattedLink = window.location.protocol + "//" + currentHost + "/github.com" + githubLink.substring(githubLink.indexOf("/", 8));
    } else if (githubLink.startsWith("github.com/")) {
        formattedLink = window.location.protocol + "//" + currentHost + "/" + githubLink;
    } else if (githubLink.startsWith("https://raw.githubusercontent.com/") || githubLink.startsWith("http://raw.githubusercontent.com/")) {
        formattedLink = window.location.protocol + "//" + currentHost + githubLink.substring(githubLink.indexOf("/", 7));
    } else if (githubLink.startsWith("raw.githubusercontent.com/")) {
        formattedLink = window.location.protocol + "//" + currentHost + "/" + githubLink;
    } else if (githubLink.startsWith("https://gist.githubusercontent.com/") || githubLink.startsWith("http://gist.githubusercontent.com/")) {
        formattedLink = window.location.protocol + "//" + currentHost + "/gist.github.com" + githubLink.substring(githubLink.indexOf("/", 18));
    } else if (githubLink.startsWith("gist.githubusercontent.com/")) {
        formattedLink = window.location.protocol + "//" + currentHost + "/" + githubLink;
    } else {
        showToast('请输入有效的GitHub链接');
        return null;
    }

    return formattedLink;
}

githubForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var formattedLink = formatGithubLink(githubLinkInput.value);
    if (formattedLink) {
        formattedLinkOutput.textContent = formattedLink;
        output.style.display = 'block';
    }
});

copyButton.addEventListener('click', function () {
    navigator.clipboard.writeText(formattedLinkOutput.textContent).then(function () {
        showToast('链接已复制到剪贴板');
    });
});

openButton.addEventListener('click', function () {
    window.open(formattedLinkOutput.textContent, '_blank');
});

function fetchAPI() {
    fetch('/api/size_limit')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            document.getElementById('sizeLimitDisplay').textContent = data.MaxResponseBodySize + ' MB';
        });

    fetch('/api/whitelist/status')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            document.getElementById('whiteListStatus').textContent = data.Whitelist ? '已开启' : '已关闭';
        });

    fetch('/api/blacklist/status')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            document.getElementById('blackListStatus').textContent = data.Blacklist ? '已开启' : '已关闭';
        });

    fetch('/api/smartgit/status')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            document.getElementById('gitCloneCacheStatus').textContent = data.enabled ? '已开启' : '已关闭';
        });

    fetch('/api/oci_proxy/status')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            if (data && typeof data.enabled !== 'undefined') {
                if (!data.enabled) {
                    document.getElementById('ociProxyStatus').textContent = '已关闭';
                } else {
                    var target = '';
                    if (data.target === 'ghcr') target = ' (ghcr.io)';
                    else if (data.target === 'dockerhub') target = ' (DockerHub)';
                    document.getElementById('ociProxyStatus').textContent = '已开启' + target;
                }
            } else {
                document.getElementById('ociProxyStatus').textContent = '无法获取';
            }
        });

    fetch('/api/shell_nest/status')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            document.getElementById('shellNestStatus').textContent = data.enabled ? '已开启' : '已关闭';
        });

    fetch('/api/version')
        .then(function (response) { return response.json(); })
        .then(function (data) {
            document.getElementById('versionBadge').textContent = data.Version;
        });
}

document.addEventListener('DOMContentLoaded', function () {
    fetchAPI();
    var currentHost = window.location.host;
    document.querySelectorAll('.guide-host').forEach(function (el) {
        el.textContent = currentHost;
    });
});