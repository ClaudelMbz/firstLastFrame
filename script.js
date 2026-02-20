const videoInput = document.getElementById('videoInput');
const videoPlayer = document.getElementById('videoPlayer');
const firstFrameCanvas = document.getElementById('firstFrameCanvas');
const lastFrameCanvas = document.getElementById('lastFrameCanvas');
const results = document.getElementById('results');
const loading = document.getElementById('loading');
const downloadFirst = document.getElementById('downloadFirst');
const downloadLast = document.getElementById('downloadLast');

videoInput.addEventListener('change', handleVideoUpload);

function handleVideoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    results.style.display = 'none';
    loading.style.display = 'block';
    
    const url = URL.createObjectURL(file);
    videoPlayer.src = url;
    
    videoPlayer.addEventListener('loadedmetadata', () => {
        extractFirstFrame();
    });
}

function extractFirstFrame() {
    videoPlayer.currentTime = 0;
    
    videoPlayer.addEventListener('seeked', function onFirstFrameSeeked() {
        captureFrame(firstFrameCanvas);
        videoPlayer.removeEventListener('seeked', onFirstFrameSeeked);
        extractLastFrame();
    }, { once: true });
}

function extractLastFrame() {
    videoPlayer.currentTime = videoPlayer.duration - 0.1;
    
    videoPlayer.addEventListener('seeked', function onLastFrameSeeked() {
        captureFrame(lastFrameCanvas);
        videoPlayer.removeEventListener('seeked', onLastFrameSeeked);
        loading.style.display = 'none';
        results.style.display = 'grid';
    }, { once: true });
}

function captureFrame(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = videoPlayer.videoWidth;
    canvas.height = videoPlayer.videoHeight;
    ctx.drawImage(videoPlayer, 0, 0, canvas.width, canvas.height);
}

downloadFirst.addEventListener('click', () => {
    downloadFrame(firstFrameCanvas, 'first-frame.png');
});

downloadLast.addEventListener('click', () => {
    downloadFrame(lastFrameCanvas, 'last-frame.png');
});

function downloadFrame(canvas, filename) {
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    });
}
