// ==========================
// SELECT ELEMENTS
// ==========================

const dashboardbtn = document.getElementById("dashboardbtn");
const feedBtn = document.getElementById("feedbtn");
const historyBtn = document.getElementById("historybtn");
const createBtn = document.getElementById("createbtn");

const postsContainer = document.querySelector("#feed .posts");
const myPostsContainer = document.getElementById("myPostsContainer");
const sections = document.querySelectorAll(".section");
const form = document.getElementById("confessionForm");

const BASE_URL = "http://localhost:3000/confessions";
const CURRENT_USER = "Anon123";


// ==========================
// SECTION CONTROL
// ==========================

function hideAllSections() {
  sections.forEach(section => section.classList.remove("active"));
}

dashboardbtn.addEventListener("click", () => {
  hideAllSections();
  document.getElementById("dashboard").classList.add("active");
  loadStats();
});

feedBtn.addEventListener("click", async () => {
  hideAllSections();
  document.getElementById("feed").classList.add("active");
  loadFeed();
});

historyBtn.addEventListener("click", async () => {
  loadStats();
  hideAllSections();
  document.getElementById("history").classList.add("active");
  loadUserPosts();
  
});

createBtn.addEventListener("click", () => {
  hideAllSections();
  document.getElementById("input").classList.add("active");
});


// ==========================
// LOAD ALL POSTS (FEED)
// ==========================

async function loadFeed() {
  try {
    const response = await fetch(BASE_URL);
    const data = await response.json();
    displayPosts(data);
  } catch (error) {
    console.log("Error loading feed:", error);
  }
}


function displayPosts(confessions) {
  postsContainer.innerHTML = "";

  confessions.forEach(conf => {

    const postDiv = document.createElement("div");
    postDiv.classList.add("post");

    // Create comments list
    let commentsHTML = "";
    if (conf.comments && conf.comments.length > 0) {
      conf.comments.forEach(c => {
        commentsHTML += `<p style="font-size:13px">💬 ${c}</p>`;
      });
    }

    postDiv.innerHTML = `
      <a>${conf.vibe}</a>
      <a>👤 ${conf.userId}</a>
      <p>${conf.text}</p>

      <button class="likeBtn" data-id="${conf._id}">
        ❤️ ${conf.reactions.like}
      </button>

      <button class="funnyBtn" data-id="${conf._id}">
        😂 ${conf.reactions.funny}
      </button>

      <div class="comments">
        ${commentsHTML}
      </div>

      <form class="commentForm commentdiv" data-id="${conf._id}">
        <input type="text" style="height:23px; width:120px" name="commentText" placeholder="Comment..." required >
        <button type="submit" class="commentbtn">Send</button>
      </form>
    `;

    postsContainer.appendChild(postDiv);
  });

  addReactionListeners();
  addCommentListeners();
}

function addCommentListeners() {
  document.querySelectorAll(".commentForm").forEach(form => {

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const postId = form.dataset.id;
      const commentText = form.commentText.value;

      try {
        await fetch(`${BASE_URL}/${postId}/comment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: commentText })
        });

        loadFeed();  // refresh posts

      } catch (error) {
        console.log("Comment error:", error);
      }
    });

  });
}


// ==========================
// REACTIONS
// ==========================

function addReactionListeners() {
  document.querySelectorAll(".likeBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      updateReaction(btn.dataset.id, "like");
    });
  });

  document.querySelectorAll(".dislikeBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      updateReaction(btn.dataset.id, "comments");
    });
  });
}

async function updateReaction(id, type) {
  try {
    await fetch(`${BASE_URL}/${id}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type })
    });

    loadFeed(); 
  } catch (error) {
    console.log("Reaction error:", error);
  }
}



form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(form);

  const data = {
    text: formData.get("text"),
    vibe: formData.get("vibe"),
    secretcode: formData.get("secretcode"),
    userId: CURRENT_USER
  };

  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.message);
      return;
    }

    alert("Confession Created Successfully!");
    form.reset();
    loadFeed();

  } catch (error) {
    console.log("Create error:", error);
  }
});



async function loadUserPosts() {
  try {
    const response = await fetch(
      `${BASE_URL}/user/${encodeURIComponent(CURRENT_USER)}`
    );

    const posts = await response.json();
    displayUserPosts(posts);

  } catch (error) {
    console.log("User posts error:", error);
  }
}

function displayUserPosts(posts) {
  myPostsContainer.innerHTML = "";

  posts.forEach(post => {
    const div = document.createElement("div");
    div.classList.add("myposts");

    div.innerHTML = `
      ${post.text}
      <span style="background-color: rgb(124, 237, 171); border-radius: 8px; padding:1px;">
        active
      </span>

      <p style="font-size: 13px; margin-left: 20px;">
        ${new Date(post.createdAt).toLocaleDateString()}
      </p>
     <div class="eddelbtn">
      <button onclick="editPost('${post._id}')">Edit</button>
      <button onclick="deletePost('${post._id}')">Delete</button>
     </div>
      `;

    myPostsContainer.appendChild(div);
  });
}


async function deletePost(id) {
  const secretcode = prompt("Enter your secret code:");
  if (!secretcode) return;

  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secretcode })
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.message);
      return;
    }

    alert("Deleted Successfully");
    loadUserPosts();

  } catch (error) {
    console.log("Delete error:", error);
  }
}



async function editPost(id) {
  const newText = prompt("Enter new text:");
  if (!newText) return;

  const secretcode = prompt("Enter your secret code:");
  if (!secretcode) return;

  try {
    const response = await fetch(`http://localhost:3000/confessions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newText, secretcode })
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.message);
      return;
    }

    alert("Post Updated Successfully");
    loadUserPosts();

  } catch (error) {
    console.log("Edit error:", error);
  }
}


window.addEventListener("DOMContentLoaded", async () => {
  try {
    const response = await fetch("/auth/status", {
      credentials: "include"
    });

    const data = await response.json();

    const app = document.getElementById("app");
    const loginSection = document.getElementById("loginSection");

    if (!app || !loginSection) return; // safety check

    if (data.loggedIn) {
      app.style.display = "block";
      loginSection.style.display = "none";
    } else {
      app.style.display = "none";
      loginSection.style.display = "block";
    }

  } catch (error) {
    console.log("Auth check error:", error);
  }
});


function addReactionListeners() {

  document.querySelectorAll(".likeBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      updateReaction(btn.dataset.id, "like");
    });
  });

  document.querySelectorAll(".funnyBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      updateReaction(btn.dataset.id, "funny");
    });
  });
}

async function loadStats() {
  try {
    const response = await fetch("/confessions/counts", {
      credentials: "include"
    });

    const data = await response.json();

    document.getElementById("totalPosts").innerText = data.totalPosts;
    document.getElementById("totalSupport").innerText = data.totalSupport;
    document.getElementById("total").innerText = data.totalPosts;
    document.getElementById("support").innerText = data.totalSupport;

  } catch (error) {
    console.log("Stats error:", error);
  }
}