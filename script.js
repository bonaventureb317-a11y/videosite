const API = "http://localhost:5000/api";

// Login
async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API + "/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();

  if (data.success) {
    localStorage.setItem("user", data.user._id);
    window.location.href = "index.html";
  } else {
    document.getElementById("msg").innerText = "Invalid credentials";
  }
}

// Fetch videos
async function loadVideos() {
  const res = await fetch(API + "/videos");
  const videos = await res.json();

  const grid = document.getElementById("videoGrid");
  grid.innerHTML = "";

  videos.forEach(v => {
    grid.innerHTML += `
      <div class="videoCard">
        <img src="/thumbnails/${v.thumbnail}" onclick="openWatch('${v._id}')">
        <h4>${v.title}</h4>
      </div>
    `;
  });
}

// Open watch page
function openWatch(id) {
  window.location.href = `watch.html?id=${id}`;
}

// Watch page load
async function loadWatch() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const res = await fetch(API + "/video/" + id);
  const video = await res.json();

  document.getElementById("title").innerText = video.title;

  const player = document.getElementById("player");
  player.src = `/videos/${video.filename}`;

  // increase view count
  await fetch(API + "/video/view/" + id, { method: "POST" });
}

function downloadVideo() {
  const player = document.getElementById("player");
  window.open(player.src, "_blank");
}

function backHome() {
  window.location.href = "index.html";
}

// Auto run
if (location.pathname.endsWith("index.html")) loadVideos();
if (location.pathname.endsWith("watch.html")) loadWatch();

async function register(){

const username = document.getElementById("username").value;
const password = document.getElementById("password").value;

const res = await fetch("http://localhost:5000/api/register",{
method:"POST",
headers:{ "Content-Type":"application/json" },
body:JSON.stringify({username,password})
});

const data = await res.json();

if(data.success){
document.getElementById("msg").innerText="Account created! You can login now.";
}else{
document.getElementById("msg").innerText=data.msg;
}

}
fetch("http://localhost:5000/api/videos")
.then(res => res.json())
.then(videos => {

const grid = document.getElementById("videoGrid");

videos.forEach(video => {

grid.innerHTML += `
<div class="movie">

<a href="watch.html?id=${video._id}">

<img src="../thumbnails/${video.thumbnail}" alt="${video.title}">

<h3>${video.title}</h3>

</a>

</div>
`;

});

})
.catch(error => console.log(error));



