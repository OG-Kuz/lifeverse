
// ======================================
// LIFEVERSE - PART 1
// GAME SETUP AND AI CHARACTERS
// ======================================

const SAVE_KEY = "lifeverse_save_v1";

const defaultState = {
  name: "Your Character",
  bio: "Living my best life ✨",
  money: 25000,
  followers: 12,
  following: 24,
  job: "Unemployed",
  salary: 0,
  posts: [],
  notifications: [],
  businesses: [],
  properties: [],
  vehicles: [],
  crimeMoney: 0,
  influence: 0,
  heat: 0,
  members: 0,
  messages: {},
  contacts: {},
  likedPosts: []
};

function loadGame() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SAVE_KEY) || "null"
    );

    return saved
      ? { ...defaultState, ...saved }
      : { ...defaultState };
  } catch {
    return { ...defaultState };
  }
}

let state = loadGame();
let currentChat = "Sophia Martinez";
let feedFilter = "all";

// ======================================
// SAVE SYSTEM
// ======================================

function saveGame() {
  localStorage.setItem(
    SAVE_KEY,
    JSON.stringify(state)
  );

  updateStats();
}

function money(amount) {
  return "₱" + Number(amount).toLocaleString("en-PH");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

// ======================================
// AI POPULATION
// ======================================

const characters = [
  {
    name: "Sophia Martinez",
    avatar: "🌸",
    bio: "Marketing manager | Coffee lover",
    posts: [
      "Finally got promoted today!! 🥹❤️",
      "Coffee and self-care. Perfect Sunday."
    ]
  },
  {
    name: "Daniel Reyes",
    avatar: "😎",
    bio: "Entrepreneur",
    posts: [
      "Thinking about opening another business.",
      "Big things coming soon!"
    ]
  },
  {
    name: "Mia Santos",
    avatar: "💗",
    bio: "Content creator",
    posts: [
      "Date night was perfect ❤️",
      "New outfit, new energy!"
    ]
  },
  {
    name: "Alex Morgan",
    avatar: "🕶️",
    bio: "Investor",
    posts: [
      "Not everything needs to be posted online.",
      "Stay focused on your goals."
    ]
  },
  {
    name: "Jake Wilson",
    avatar: "🧢",
    bio: "Photographer",
    posts: [
      "Another day, another adventure!",
      "Life is too short to stay indoors."
    ]
  }
];

const firstNames = [
  "Lucas", "Emma", "Olivia", "Noah", "Liam",
  "Isabella", "Ethan", "Ava", "Mason", "Chloe",
  "Gabriel", "Sofia", "Nathan", "Ella", "Adrian",
  "Hannah", "Caleb", "Zoe", "Marcus", "Luna"
];

const lastNames = [
  "Garcia", "Reyes", "Santos", "Cruz", "Miller",
  "Wilson", "Anderson", "Taylor", "Rivera", "Brooks"
];

const avatars = [
  "😎", "🌸", "💗", "🧢",
  "🦋", "🔥", "🎧", "✨"
];

const allCharacters = [...characters];

for (let i = 0; i < 200; i++) {
  allCharacters.push({
    name:
      firstNames[i % firstNames.length] + " " +
      lastNames[
        Math.floor(i / firstNames.length) % lastNames.length
      ],
    avatar: avatars[i % avatars.length],
    bio: "Living my best life ✨",
    posts: ["Another day, another opportunity!"]
  });
}

// ======================================
// INITIAL SOCIAL MEDIA POSTS
// ======================================

const initialPosts = [
  {
    id: 1,
    name: "Sophia Martinez",
    handle: "@sophiam",
    avatar: "🌸",
    text: "GUYS!! I finally got promoted!! 😭❤️",
    likes: 128,
    comments: [],
    following: true,
    time: "2 min ago"
  },
  {
    id: 2,
    name: "Daniel Reyes",
    handle: "@danreyes",
    avatar: "😎",
    text: "Thinking of opening my own coffee shop ☕",
    likes: 56,
    comments: [],
    following: true,
    time: "8 min ago"
  },
  {
    id: 3,
    name: "Mia Santos",
    handle: "@miasantos",
    avatar: "💗",
    text: "Date night was perfect ❤️",
    likes: 314,
    comments: [],
    following: true,
    time: "15 min ago"
  }
];

function getPosts() {
  return [...state.posts, ...initialPosts];
}

function createPost() {
  const input = document.getElementById("postInput");
  const text = input.value.trim();

  if (!text) return;

  state.posts.unshift({
    id: Date.now(),
    name: state.name,
    handle: "@you",
    avatar: "Y",
    text: text,
    likes: 0,
    comments: [],
    following: true,
    time: "Just now"
  });

  input.value = "";

  addNotification("You published a post!");
  saveGame();
  renderPosts();
}

function likePost(id) {
  const post = getPosts().find(p => p.id === id);
  if (!post) return;

  if (state.likedPosts.includes(id)) {
    state.likedPosts =
      state.likedPosts.filter(x => x !== id);
    post.likes = Math.max(0, post.likes - 1);
  } else {
    state.likedPosts.push(id);
    post.likes++;
  }

  saveGame();
  renderPosts();
}

function addComment(id) {
  const input = document.getElementById("comment-" + id);

  if (!input || !input.value.trim()) return;

  const post = getPosts().find(p => p.id === id);

  post.comments.push(
    state.name + ": " + input.value.trim()
  );

  saveGame();
  renderPosts();
}

function toggleComments(id) {
  const el = document.getElementById("comments-" + id);
  if (!el) return;

  if (document.getElementById("comment-" + id)) return;

  const input = document.createElement("input");
  input.id = "comment-" + id;
  input.placeholder = "Write a comment...";

  const button = document.createElement("button");
  button.textContent = "Send";
  button.onclick = () => addComment(id);

  el.append(input, button);
}

function sharePost(id) {
  addNotification("You shared a post!");
  alert("Post shared!");
}

function setFeedFilter(filter, button) {
  feedFilter = filter;

  document.querySelectorAll(".filter").forEach(b => {
    b.classList.remove("active");
  });

  button.classList.add("active");
  renderPosts();
}

// ======================================
// DISPLAY SOCIAL MEDIA FEED
// ======================================

function renderPosts() {
  const container = document.getElementById("posts");
  if (!container) return;

  const posts = getPosts().filter(p =>
    feedFilter === "all" || p.following
  );

  container.innerHTML = posts.map(p => {
    const liked = state.likedPosts.includes(p.id);

    return `
      <article class="post">

        <div class="post-header">
          <div class="post-avatar">
            ${escapeHTML(p.avatar)}
          </div>

          <div>
            <div class="post-name">
              ${escapeHTML(p.name)}
            </div>

            <div class="post-time">
              ${escapeHTML(p.handle)} · ${escapeHTML(p.time)}
            </div>
          </div>
        </div>

        <div class="post-text">
          ${escapeHTML(p.text)}
        </div>

        <small>
          ${p.likes} likes · ${p.comments.length} comments
        </small>

        <div class="post-actions">

          <button onclick="likePost(${p.id})">
            ${liked ? "❤️ Liked" : "♡ Like"}
          </button>

          <button onclick="toggleComments(${p.id})">
            💬 Comment
          </button>

          <button onclick="sharePost(${p.id})">
            ↗ Share
          </button>

        </div>

        <div id="comments-${p.id}">
          ${p.comments.map(c =>
            `<div class="comment">${escapeHTML(c)}</div>`
          ).join("")}
        </div>

      </article>
    `;
  }).join("");

  renderProfile();
}

// ======================================
// NAVIGATION
// ======================================

function showPage(page, button) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
  });

  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.remove("active");
  });

  document.getElementById(page)?.classList.add("active");

  if (button) button.classList.add("active");

  if (page === "explore") renderPeople();
  if (page === "messages") renderMessages();
  if (page === "notifications") renderNotifications();
  if (page === "underworld") renderUnderworld();
  if (page === "life") updateStats();
  if (page === "business") renderBusinesses();
  if (page === "profile") renderProfile();
}
// PEOPLE AND FOLLOWERS

function renderPeople() {
  const container = document.getElementById("peopleList");
  if (!container) return;

  container.innerHTML = allCharacters.slice(0, 30).map((p, i) => `
    <div class="card post-header">
      <div class="post-avatar">${p.avatar}</div>

      <div style="flex:1">
        <b>${escapeHTML(p.name)}</b>
        <div class="post-time">${escapeHTML(p.bio)}</div>
      </div>

      <button class="primary" onclick="followPerson(${i})">
        ${state.contacts[p.name] ? "Following" : "Follow"}
      </button>
    </div>
  `).join("");
}

function followPerson(i) {
  const person = allCharacters[i];

  if (state.contacts[person.name]) return;

  state.contacts[person.name] = true;
  state.followers++;
  state.following++;

  addNotification("You followed " + person.name);

  saveGame();
  renderPeople();
}

function createStory() {
  const text = prompt("What would you like to share?");

  if (text && text.trim()) {
    addNotification("Your story was published!");
    alert("Your story was published!");
  }
}

// ======================================
// PRIVATE MESSAGES
// ======================================

function renderMessages() {
  const list = document.getElementById("chatList");
  if (!list) return;

  list.innerHTML = characters.map(p => `
    <div class="chat-user ${currentChat === p.name ? "active" : ""}"
      onclick="selectChat('${p.name}')">
      ${p.avatar} ${escapeHTML(p.name)}
    </div>
  `).join("");

  renderChat();
}

function selectChat(name) {
  currentChat = name;
  renderMessages();
}

function renderChat() {
  const title = document.getElementById("chatTitle");
  const container = document.getElementById("chatMessages");

  if (!title || !container) return;

  title.textContent = currentChat;

  const messages = state.messages[currentChat] || [];

  container.innerHTML = messages.map(m => `
    <div class="bubble ${m.mine ? "mine" : ""}">
      ${escapeHTML(m.text)}
    </div>
  `).join("");

  container.scrollTop = container.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById("messageInput");
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  if (!state.messages[currentChat]) {
    state.messages[currentChat] = [];
  }

  state.messages[currentChat].push({
    mine: true,
    text
  });

  input.value = "";

  saveGame();
  renderChat();

  setTimeout(() => {
    const responses = [
      "Haha, that's interesting! 😂",
      "Really? Tell me more!",
      "I totally understand ❤️",
      "We should hang out sometime!",
      "That's actually a good idea!",
      "How has your day been?",
      "OMG, tell me everything!",
      "I was just thinking about that!"
    ];

    state.messages[currentChat].push({
      mine: false,
      text: responses[
        Math.floor(Math.random() * responses.length)
      ]
    });

    saveGame();
    renderChat();
  }, 900);
}

// ======================================
// NOTIFICATIONS
// ======================================

function addNotification(text) {
  state.notifications.unshift({
    text,
    time: new Date().toLocaleTimeString()
  });

  saveGame();
}

function renderNotifications() {
  const container = document.getElementById("notificationList");
  if (!container) return;

  container.innerHTML = state.notifications.map(n => `
    <div class="card">
      <p>${escapeHTML(typeof n === "string" ? n : n.text)}</p>
      <small>${escapeHTML(n.time || "")}</small>
    </div>
  `).join("");
}

// ======================================
// PROFILE
// ======================================

function editProfile() {
  const name = prompt("Display name:", state.name);

  if (name && name.trim()) {
    state.name = name.trim();
  }

  const bio = prompt("Your bio:", state.bio);

  if (bio !== null) {
    state.bio = bio;
  }

  saveGame();
  renderProfile();
}

function renderProfile() {
  const posts = state.posts.filter(p => p.handle === "@you");

  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  set("profileName", state.name);
  set("profileBio", state.bio);
  set("postCount", posts.length);
  set("followerCount", state.followers);
  set("followingCount", state.following);

  set("sideName", state.name);
  set("sideHandle", "@youraccount");

  set("sideAvatar", state.name.charAt(0).toUpperCase());
  set("headerAvatar", state.name.charAt(0).toUpperCase());
  set("profileAvatar", state.name.charAt(0).toUpperCase());

  const container = document.getElementById("profilePosts");

  if (container) {
    container.innerHTML = posts.map(p => `
      <div class="card">
        <b>${escapeHTML(p.name)}</b>
        <p>${escapeHTML(p.text)}</p>
        <small>${p.likes} likes</small>
      </div>
    `).join("");
  }
}
// ======================================
// LIFE AND MONEY
// ======================================

function updateStats() {
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  set("wallet", money(state.money));
  set("sideWallet", money(state.money));
  set("occupation", state.job);

  set(
    "reputation",
    state.heat > 60 ? "Controversial" : "Neutral"
  );

  set("networth", money(
    state.money +
    state.properties.length * 100000 +
    state.vehicles.length * 250000
  ));

  set("heat", state.heat + "%");
  set("crimeMoney", money(state.crimeMoney));
  set("influence", state.influence + " XP");
  set("members", state.members);

  set(
    "propertyList",
    state.properties.join(", ") || "No properties owned."
  );

  set(
    "vehicleList",
    state.vehicles.join(", ") || "No vehicles owned."
  );

  const progress = document.getElementById("crimeProgress");

  if (progress) {
    progress.style.width =
      Math.min(100, state.influence / 1500 * 100) + "%";
  }

  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

// ======================================
// JOBS
// ======================================

const availableJobs = [
  {
    name: "Junior Marketing Assistant",
    salary: 25000
  },
  {
    name: "Restaurant Manager",
    salary: 35000
  },
  {
    name: "Software Developer",
    salary: 60000
  },
  {
    name: "Corporate Executive",
    salary: 120000
  }
];

function getJob() {
  if (state.job !== "Unemployed") {
    alert("You already have a job!");
    return;
  }

  const selected = availableJobs[0];

  state.job = selected.name;
  state.salary = selected.salary;

  addNotification("You got a new job!");
  saveGame();

  alert("Congratulations! Your salary is " + money(selected.salary));
}

function collectSalary() {
  if (!state.salary) {
    alert("You don't have a job yet!");
    return;
  }

  state.money += state.salary;

  saveGame();

  alert("Salary received: " + money(state.salary));
}

// ======================================
// PROPERTIES AND VEHICLES
// ======================================

function buyProperty() {
  if (state.money < 100000) {
    alert("You need ₱100,000.");
    return;
  }

  state.money -= 100000;
  state.properties.push("Apartment");

  saveGame();

  alert("You purchased an apartment!");
}

function buyCar() {
  if (state.money < 250000) {
    alert("You need ₱250,000.");
    return;
  }

  state.money -= 250000;
  state.vehicles.push("Car");

  saveGame();

  alert("You purchased a car!");
}

// ======================================
// BUSINESSES
// ======================================

function startBusiness() {
  if (state.money < 10000) {
    alert("You need ₱10,000.");
    return;
  }

  state.money -= 10000;

  state.businesses.push({
    name: "Online Store",
    income: 2000
  });

  saveGame();
  renderBusinesses();

  alert("Your online business is open!");
}

function renderBusinesses() {
  const container = document.getElementById("businessList");
  if (!container) return;

  if (!state.businesses.length) {
    container.textContent = "No businesses yet.";
    return;
  }

  container.innerHTML = state.businesses.map((b, i) => `
    <div class="card">
      <h3>${escapeHTML(b.name)}</h3>
      <p>Potential income: ${money(b.income)}</p>

      <button class="primary" onclick="collectBusiness(${i})">
        Collect Earnings
      </button>
    </div>
  `).join("");
}

function collectBusiness(i) {
  const business = state.businesses[i];
  if (!business) return;

  state.money += business.income;

  addNotification(business.name + " generated income!");

  saveGame();
  renderBusinesses();
}

// ======================================
// FICTIONAL UNDERWORLD CAREER
// ======================================

const crimeRanks = [
  { name: "Independent", xp: 0 },
  { name: "Street Operator", xp: 100 },
  { name: "Organization Leader", xp: 300 },
  { name: "Crime Boss", xp: 700 },
  { name: "Cartel Leader", xp: 1500 }
];

const marketGoods = [
  { name: "Unregistered Collectibles", price: 1000 },
  { name: "Fictional Encrypted Data", price: 2500 },
  { name: "Restricted Artifacts", price: 5000 }
];

function getCrimeRank() {
  let rank = crimeRanks[0];

  for (const r of crimeRanks) {
    if (state.influence >= r.xp) {
      rank = r;
    }
  }

  return rank;
}

function renderUnderworld() {
  updateStats();

  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  set("crimeRank", getCrimeRank().name);
  set("crimeProgressText", state.influence + " influence XP");

  set(
    "crimeCareer",
    "Current title: " + getCrimeRank().name
  );

  set(
    "organizationInfo",
    state.members + " organization members."
  );

  const market = document.getElementById("marketList");

  if (market) {
    market.innerHTML = marketGoods.map(g => `
      <div class="trend">
        <span>${escapeHTML(g.name)}</span>
        <span>${money(g.price)}</span>
      </div>
    `).join("") + `
      <button class="primary" onclick="runCrimeScenario()">
        Start Fictional Market Event
      </button>
    `;
  }

  const suppliers = document.getElementById("supplierList");

  if (suppliers) {
    suppliers.innerHTML = `
      <div class="trend">🕴️ The Broker — Unknown</div>
      <div class="trend">🌙 Night Market Contact — Neutral</div>
      <div class="trend">🎩 The Collector — Trusted</div>
    `;
  }
}

// Fictional black-market business events
// use imaginary goods and abstract scenarios.

function runCrimeScenario() {
  if (state.money < 1000) {
    alert("You need ₱1,000.");
    return;
  }

  state.money -= 1000;
  state.crimeMoney += 2000;
  state.influence += 20;
  state.heat = Math.min(100, state.heat + 5);

  addNotification("A fictional underground event concluded!");

  saveGame();
  renderUnderworld();

  alert("You earned ₱2,000 in fictional underground funds!");
}

function recruitMember() {
  if (state.money < 5000 || state.influence < 100) {
    alert("You need ₱5,000 and 100 influence XP.");
    return;
  }

  state.money -= 5000;
  state.members++;
  state.influence += 25;
  state.heat = Math.min(100, state.heat + 3);

  saveGame();
  renderUnderworld();

  alert("A fictional associate joined your organization!");
}

function expandOrganization() {
  if (state.influence < 300 || state.money < 20000) {
    alert("You need ₱20,000 and 300 influence XP.");
    return;
  }

  state.money -= 20000;
  state.influence += 100;
  state.heat = Math.min(100, state.heat + 10);

  saveGame();
  renderUnderworld();

  alert("Your organization expanded!");
}

function reduceHeat() {
  if (state.money < 3000) {
    alert("You need ₱3,000.");
    return;
  }

  state.money -= 3000;
  state.heat = Math.max(0, state.heat - 20);

  saveGame();
  renderUnderworld();

  alert("Legal expenses paid. Police attention decreased.");
}

// ======================================
// RANDOM WORLD EVENTS
// ======================================

function randomWorldEvent() {
  const events = [
    "Sophia Martinez posted a new photo 📸",
    "Daniel Reyes is looking for business partners.",
    "Mia Santos started a relationship ❤️",
    "Alex Morgan posted something mysterious.",
    "Jake Wilson uploaded travel photos ✈️",
    "Someone mentioned you in a conversation."
  ];

  const event = events[
    Math.floor(Math.random() * events.length)
  ];

  addNotification(event);
}

// ======================================
// START GAME
// ======================================

function initializeGame() {
  renderPosts();
  renderProfile();
  renderPeople();
  renderMessages();
  renderNotifications();
  renderBusinesses();
  updateStats();
  renderUnderworld();

  setInterval(() => {
    if (Math.random() < 0.35) {
      randomWorldEvent();
    }
  }, 60000);
}

initializeGame();
