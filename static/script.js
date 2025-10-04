const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const FRAME_INTERVAL = 200; // 5 FPS
let lastFrameTime = 0;

async function sendFrame(timestamp) {
  if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg");

    try {
      const response = await fetch("/process_frame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });

      const result = await response.json();
      if (result.detected) {
        console.log("Detected hand landmarks:", result.landmarks);
      }
    } catch (err) {
      console.error(err);
    }

    lastFrameTime = timestamp;
  }
  requestAnimationFrame(sendFrame);
}

async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
  await new Promise((resolve) => (video.onloadedmetadata = resolve));
  video.play();
  requestAnimationFrame(sendFrame);
}

setupCamera();
