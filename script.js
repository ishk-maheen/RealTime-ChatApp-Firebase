import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-analytics.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  onChildAdded,
  remove,
  update
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAxvl7GBIVItyIU16NRv6lV34CE_yyo9h8",
  authDomain: "real-time-database-93f22.firebaseapp.com",
  databaseURL: "https://real-time-database-93f22-default-rtdb.firebaseio.com",
  projectId: "real-time-database-93f22",
  storageBucket: "real-time-database-93f22.appspot.com", // ✅ not .app
  messagingSenderId: "341103781925",
  appId: "1:341103781925:web:6a6bcabe2e5015379b37cc",
  measurementId: "G-VH438Z9FQR"
};

const app = initializeApp(firebaseConfig);
getAnalytics(app);
const auth = getAuth(app);
const db = getDatabase(app);
const provider = new GoogleAuthProvider();

/* === Authentication Events === */
document.getElementById('signup')?.addEventListener('click', () => {
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;

  createUserWithEmailAndPassword(auth, email, password)
    .then(() => {
      alert("SignUp Successfully! ✅");
      window.location.href = 'user.html';
    })
    .catch(error => alert(error.message));
});

document.getElementById('login')?.addEventListener('click', () => {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  if (!email || !password) return alert("Please fill in all fields!");

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      alert("Login Successfully! ✅");
      window.location.href = 'user.html';
    })
    .catch(error => alert(error.message));
});

document.getElementById('google')?.addEventListener('click', () => {
  signInWithPopup(auth, provider)
    .then(() => {
      alert('Login Successfully!');
      window.location.href = 'user.html';
    })
    .catch(error => alert(error.message));
});

document.getElementById('logoutBtn')?.addEventListener('click', () => {
  signOut(auth)
    .then(() => {
      alert('LogOut Successfully! ❤️');
      window.location.href = 'feedback.html';
    })
    .catch(error => alert(error.message));
});

document.getElementById("goback")?.addEventListener("click", () => {
  window.location.href = "index.html";
});

document.getElementById("user")?.addEventListener("click", () => {
  const username = document.getElementById("username").value.trim();
  if (!username) return alert("Please enter a username!");
  localStorage.setItem("username", username);
  window.location.href = "chat.html";
});

/* === Chat Functionality === */
window.sendMessage = function () {
  const message = document.getElementById("message").value.trim();
  const username = localStorage.getItem("username");

  if (!message || !username) return;

  // Save message to Firebase
  push(ref(db, "messages"), {
    username: username,
    message: message,
    time: new Date().toLocaleTimeString()
  })
    .then(() => document.getElementById("message").value = "")
    .catch(error => alert("Error: " + error.message));
};


/* === Display Messages in Real-time === */
window.onload = function () {
  const chatBox = document.getElementById("chat-box");
  if (!chatBox) return;

  const currentUsername = localStorage.getItem("username");

  onChildAdded(ref(db, "messages"), (snapshot) => {
    const data = snapshot.val();
    const messageId = snapshot.key;

    const container = document.createElement("div");
    container.classList.add("message-container");
    container.classList.add(data.username === currentUsername ? "sent" : "received");

    const wrapper = document.createElement("div");
    wrapper.classList.add("message-wrapper", "fade-in");

    const msg = document.createElement("div");
    msg.classList.add("message-text");
    msg.textContent = `${data.username}: ${data.message}`;

    wrapper.appendChild(msg);
    container.appendChild(wrapper);

    // Add edit/delete only for user’s messages
    if (data.username === currentUsername) {
      const btnContainer = document.createElement("div");
      btnContainer.classList.add("btn-container");

      const editBtn = document.createElement("span");
      editBtn.textContent = "✏️";
      editBtn.classList.add("edit-icon");
      editBtn.title = "Edit message";
      editBtn.addEventListener("click", () => editMessage(messageId, container, data.message));

      const delBtn = document.createElement("span");
      delBtn.textContent = "🗑️";
      delBtn.classList.add("delete-icon");
      delBtn.title = "Delete message";
      delBtn.addEventListener("click", () => {
        if (confirm("Delete this message?")) deleteMessage(messageId, container);
      });

      btnContainer.appendChild(editBtn);
      btnContainer.appendChild(delBtn);
      wrapper.appendChild(btnContainer);
    }

    chatBox.appendChild(container);
    chatBox.scrollTop = chatBox.scrollHeight;
  });
};

/* === Message Editing / Deleting === */
function deleteMessage(messageId, messageElement) {
  remove(ref(db, `messages/${messageId}`))
    .then(() => {
      messageElement.querySelector(".message-text").textContent = "This message was deleted";
      messageElement.querySelector(".edit-icon").remove();
      messageElement.querySelector(".delete-icon").remove();
    })
    .catch(error => alert("Error deleting message: " + error.message));
}

function editMessage(messageId, messageElement, oldText) {
  const username = localStorage.getItem("username");
  const newText = prompt("Edit your message:", oldText);
  if (newText && newText.trim() !== "") {
    update(ref(db, `messages/${messageId}`), { message: newText })
      .then(() => {
        messageElement.querySelector(".message-text").textContent = username + ": " + newText + "(edited)";
      })
      .catch(error => alert("Error updating message: " + error.message));
  }
}

/* === Theme Toggle === */
const themeBtn = document.getElementById("themeToggleBtn");
themeBtn?.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

const feedback = document.getElementById("feedback-form");

feedback.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const fatherName = document.getElementById("fatherName").value;
  const gender = document.querySelector('input[name="gender"]:checked')?.value || "Not Specified";
  const date = document.getElementById("date").value;
  const email = document.getElementById("email").value;
  const rating = document.getElementById("rating").value;
  const message = document.getElementById("message").value;

  push(ref(db, "Feedback"), { name, fatherName, gender, date, email, rating, message })
    .then(() => {
      alert("Thanks for your feedback! 💖");
      feedback.reset();
      window.location.href = "index.html";
    })
    .catch((error) => {
      alert("Error: " + error.message);
    });

});