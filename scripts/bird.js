let board; // represents our canvas
let boardWidth = 360;
let boardHeight = 640;
let context; // used for drawing on our canvas

let birddWidth = 35; // as our image is 1024x1024 hence 1:1 ratio
let birdHeight = 35   ;
let birdX = boardWidth/8; // bird X position on canvas
let birdY = boardHeight/2; // bird Y position on canvas
let birdImg;

let bird = {
  x : birdX,
  y : birdY,
  width : birddWidth,
  height : birdHeight
}

// pipes
let pipeArray = [];
let pipeWidth = 64;  // width to height ratio 140/10222 = 1/7.5 or 1/8
let pipeHeight = 512;
let pipeX =  boardWidth;
let pipeY = 0;

let topPipeImg;
let bottomPipeImg;

// game physics
let velocityX = -1.3; // pipes moving left speed
let velocityY = 0; //bird jump speed
let gravity = 0.2; // acceleration  

let gameOver = false;

let score = 0;

let highscore = 0;

window.onload = function() {
  board = document.getElementById("board");
  board.height = boardHeight;
  board.width = boardWidth;
  board.style.marginTop = 10 + "px";
  context = board.getContext("2d") // used for drawing on the board

  /*
  // draw flappy bird
  context.fillStyle = "green"; //changes pen color to green
  context.fillRect(bird.x, bird.y, bird.width, bird.height);
  */

  // load the image of bird
  birdImg = new Image();
  birdImg.src = "./images/bird2.jpg";
  birdImg.onload = function() {
    context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height)  // similar to fill rect but one extra param for image
  }

  topPipeImg = new Image();
  topPipeImg.src = "./images/topPipe.jpg";
  
  bottomPipeImg = new Image();
  bottomPipeImg.src = "./images/bottomPipe.jpg";

  requestAnimationFrame(update);

  setInterval(placePipes, 1200); // 1200ms= 1.2 seconds

  document.addEventListener('keydown',moveBird);
} 

function update() { // updating the frames of the canvas
  requestAnimationFrame(update);
  if (gameOver === true) {
    return;
  }
  context.clearRect(0, 0, board.width, board.height);
  // as everytime we update our canvas we want to delete the old one 

  // bird
  velocityY += gravity;
  // bird.y += velocityY;
  bird.y = Math.max(bird.y + velocityY, 0); // bascially bird cant go above the canvas
  context.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

  if (bird.y > board.height) { // bird has fallen
    gameOver = true;
  }

  // pipes
  for (let i=0; i < pipeArray.length; i++) {
    let pipe = pipeArray[i];
    pipe.x += velocityX;
    context.drawImage(pipe.img, pipe.x, pipe.y, pipe.width, pipe.height);

    if (pipe.passed === false && bird.x > pipe.x + pipe.width) {
      // pipe.x = left corner of pipe, pipe.x + pipe.width = right corner
      score += 0.5; // score updates for both top and bottom pipe hence 0.5*2=1
      pipe.passed = true;
    }

    if (detectCollision(bird, pipe)) {
      gameOver = true;
    }
  }

  highscore = Math.max(highscore, score);

  // clearing pipes that have gone off screen to avoid memory issues in array
  while (pipeArray.length > 0 && pipeArray[0].x + pipeWidth < 0) {
    pipeArray.shift(); //removes first element from the array
  }

  // score
  context.fillStyle = "white"; // color of font for score
  context.font="25px sans-serif";
  context.fillText(`SCORE: ${score}`, 5, 45);  // 5 and 45 are x and y position
  context.fillText(`HIGHSCORE: ${highscore}`, 5, 90);

  if (gameOver) {
    context.font="45px sans-serif";
    context.fillText("GAME OVER", 50, 150);
    context.fillText("OIL UP", 110, 210);
  }
}

function placePipes() {
  if (gameOver === true) {
    return;
  }

  let randompipeY = pipeY - pipeHeight/4 - Math.random()*(pipeHeight/2);
  /*
  0 - 128 - [0,1)*(512/2)
  pipe is moving up by (128 + [0,1)*(512/2)) randomly
  hence the y position of top pipe ranges from
  -3/4 of pipe height to -1/4 of pipe height
  */
  let openingSpace = board.height/4; // distance between the pipes

  let topPipe = {
    img : topPipeImg,
    x : pipeX,
    y : randompipeY,
    width : pipeWidth,
    height : pipeHeight,
    passed : false // it checks for if the bird has passed this pipe yet
  }

  pipeArray.push(topPipe);


  let bottomPipe = {
    img : bottomPipeImg,
    x : pipeX,
    y : randompipeY + pipeHeight + openingSpace,
    width : pipeWidth,
    height : pipeHeight,
    passed : false
  }
  pipeArray.push(bottomPipe);
}

function moveBird(key) {
  if (key.code === 'Space' || key.code === 'ArrowUp') {
     // make the bird jump
     velocityY = -5.5;

     //reset game
     if (gameOver === true) {
      // just reset everything to normal settings
      bird.y = birdY;
      pipeArray = [];
      score = 0;
      gameOver = false;
     }
  }
}

function detectCollision(a,b) { 
  // two rectangles a and b to compare positions of bird and pipe
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b. height &&
         a.y + a.height > b.y;
  // we are returning boolean here
}