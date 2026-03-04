const video = document.getElementById('video')
Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
  faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
  faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
  faceapi.nets.faceExpressionNet.loadFromUri('/models')
]).then(startVideo).catch(err => console.error(err))
function startVideo() {
  navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
    video.srcObject = stream
    video.play().catch(() => { })
  }).catch(err => console.error(err))
}
video.addEventListener('playing', () => {
  const canvas = faceapi.createCanvasFromMedia(video)
  document.body.appendChild(canvas)
  const displaySize = { width: video.videoWidth || video.width, height: video.videoHeight || video.height }
  faceapi.matchDimensions(canvas, displaySize)
  let lastExp = null
  let clearId = null
  async function onFrame() {
    try {
      const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceExpressions()
      const resizedDetections = faceapi.resizeResults(detections, displaySize)
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      faceapi.draw.drawDetections(canvas, resizedDetections)
      faceapi.draw.drawFaceLandmarks(canvas, resizedDetections)
      faceapi.draw.drawFaceExpressions(canvas, resizedDetections)
      if (detections.length > 0 && detections[0].expressions) {
        const exprObj = detections[0].expressions
        const labels = ['happy', 'angry', 'disgusted', 'fearful', 'neutral', 'sad', 'surprised']
        const allArr = labels.map(l => exprObj[l] || 0)
        let high = 0
        let exp = labels[0]
        for (let i = 0; i < allArr.length; i++) {
          if (allArr[i] > high) {
            high = allArr[i]
            exp = labels[i]
          }
        }
        if (exp !== lastExp) {
          lastExp = exp
          const ele = document.getElementById('pre')

          const text= document.getElementById('text')
          const des = document.getElementById('des')
          if (ele) {
            // ele.innerText = "You're " + exp + " now!"
            switch (exp) {
              case 'happy':
                ele.style.backgroundImage = "url('../images/happy.png')";
                text.innerText = "You're " + exp + " now!"
                des.innerText = "Happiness is contagious!"
                break
              case 'angry':

                ele.style.backgroundImage = "url('../images/angry.png')";
                  text.innerText = "You're " + exp + " now!"
                   des.innerText = "Don't be angry, be happy :)"
                ele.style.color = 'red'
                break
              case 'neutral':
                ele.style.backgroundImage = "url('../images/ne.png')";
                  text.innerText = "You're " + exp + " now!"
                   des.innerText = "On energy saving mode :)"
                break
              case 'disgusted':
                ele.style.backgroundImage = "url('../images/dis.png')";
                  text.innerText = "You're " + exp + " now!"
                   des.innerText = "Happiness is contagious!"
                break
              case 'fearful':
                ele.style.backgroundImage = "url('../images/fear.png')";
                  text.innerText = "You're " + exp + " now!"
                   des.innerText = "Embrace your fears, they make you stronger!"
                break
              case 'sad':
                ele.style.backgroundImage = "url('../images/sad.png')";
                  text.innerText = "You're " + exp + " now!"
                   des.innerText = "Broken but breathing"
                break
              case 'surprised':
                ele.style.backgroundImage = "url('../images/surp.png')";
                  text.innerText = "You're " + exp + " now!"
                   des.innerText = " Unbelievable!"
                break
            }
            if (clearId) clearTimeout(clearId)
            clearId = setTimeout(() => {
              if (ele) {
                ele.style.backgroundImage = ''
                ele.style.color = ''
                ele.innerText = ''
              }
              clearId = null
              lastExp = null
            }, 3000)
          }
        }
      }
    } catch (err) {
      console.error(err)
    }
    requestAnimationFrame(onFrame)
  }
  onFrame()
})