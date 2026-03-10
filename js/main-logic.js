// Centralized logic for the Hjemme-oppgaver app
let childData = { balance: 0, tasks: [] };
let currentTask = null;
let activeChildId = null;
let db = null;
let auth = null;
let currentUser = null;
let unsubscribeSnapshot = null;

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
    apiKey: "AIzaSyBbiHUfTR0WqpH08QvT0-ymzUbqA-VwH8w",
    authDomain: "hjemme-oppgaver.firebaseapp.com",
    databaseURL: "https://hjemme-oppgaver-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "hjemme-oppgaver",
    storageBucket: "hjemme-oppgaver.firebasestorage.app",
    messagingSenderId: "671248236412",
    appId: "1:671248236412:web:084f5238ee78743df4eef9",
    measurementId: "G-GCS9B93S8D"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
db = firebase.firestore();
auth = firebase.auth();

// --- AUTHENTICATION ---

function signOutUser() {
    auth.signOut().then(() => {
        window.location.href = '../index.html';
    });
}

// Task configuration for all children
const allChildrenTasks = {
    'elias': [
        { "label": "Vaske opp", "effort": "heavy", "question": "Vask opp for en belønning!" },
        { "label": "Laste/losse oppvaskmaskin", "effort": "heavy", "question": "Hjelp til med oppvaskmaskinen" },
        { "label": "Lage mat", "effort": "heavy", "question": "Hjelp til med matlagingen" },
        { "label": "Pakke lunsj", "effort": "low", "question": "Pakk lunsjen din selv" },
        { "label": "Støvsuge kjøkken", "effort": "heavy", "question": "Støvsug kjøkkengulvet" },
        { "label": "Ta ut søpla", "effort": "low", "question": "Gå ut med søpla" },
        { "label": "Rydde benker", "effort": "heavy", "question": "Rydd av kjøkkenbenkene" },
        { "label": "Rede senga", "effort": "low", "question": "Re opp sengen din" },
        { "label": "Vanne planter", "effort": "low", "question": "Gi plantene litt vann" },
        { "label": "Tørke støv", "effort": "low", "question": "Tørk støv av overflater" },
        { "label": "Moppe gulv", "effort": "heavy", "question": "Mopp gulvet der det trengs" },
        { "label": "Rydde rommet", "effort": "heavy", "question": "Rydd rommet ditt skikkelig" }
    ],
    'alma': [
        { "label": "Vaske opp", "effort": "heavy", "question": "Vask opp for en belønning!" },
        { "label": "Laste/losse oppvaskmaskin", "effort": "heavy", "question": "Hjelp til med oppvaskmaskinen" },
        { "label": "Pakke lunsj", "effort": "low", "question": "Pakk lunsjen din selv" },
        { "label": "Støvsuge kjøkken", "effort": "heavy", "question": "Støvsug kjøkkengulvet" },
        { "label": "Ta ut søpla", "effort": "low", "question": "Gå ut med søpla" },
        { "label": "Rydde benker", "effort": "heavy", "question": "Rydd av kjøkkenbenkene" },
        { "label": "Rede senga", "effort": "low", "question": "Re opp sengen din" },
        { "label": "Vanne planter", "effort": "low", "question": "Gi plantene litt vann" },
        { "label": "Tørke støv", "effort": "low", "question": "Tørk støv av overflater" },
        { "label": "Rydde rommet", "effort": "heavy", "question": "Rydd rommet ditt skikkelig" }
    ],
    'ola': [
        { "label": "Rydde leker", "effort": "heavy", "question": "Rydd bort alle lekene dine" },
        { "label": "Vanne planter", "effort": "low", "question": "Hjelp til å vanne plantene" },
        { "label": "Bøker i hylle", "effort": "low", "question": "Sett bøkene dine på plass i hylla" },
        { "label": "Kos", "effort": "low", "question": "Tjen litt penger ved å gi en god kos!" },
        { "label": "Klem", "effort": "low", "question": "Gi en klem for en liten belønning" },
        { "label": "Snuggle", "effort": "low", "question": "Tid for litt snuggling" },
        { "label": "Klær i kurv", "effort": "low", "question": "Legg skittentøyet i kurven" },
        { "label": "Tørke støv nede", "effort": "low", "question": "Tørk støv der du rekker opp" },
        { "label": "Hjelpe med varer", "effort": "heavy", "question": "Hjelp til å bære inn dagligvarer" },
        { "label": "Sortere bestikk", "effort": "heavy", "question": "Hjelp til å sortere bestikket" }
    ],
    'klara': [
        { "label": "Kos", "effort": "low", "question": "Klara får kos" },
        { "label": "Klem", "effort": "low", "question": "Klara får en god klem" },
        { "label": "Snuggle", "effort": "low", "question": "Klara får snuggle" },
        { "label": "Masse klemmer", "effort": "low", "question": "Klara får masse klemmer" },
        { "label": "Bli holdt", "effort": "low", "question": "Klara får bli holdt" },
        { "label": "Kjærlighet", "effort": "low", "question": "Klara får kjærlighet" },
        { "label": "Fangtid", "effort": "low", "question": "Klara får tid på fanget" },
        { "label": "Varme klemmer", "effort": "low", "question": "Klara får varme klemmer" },
        { "label": "Verdsatt", "effort": "low", "question": "Klara blir verdsatt" }
    ]
};

// --- CORE DATA & FIRESTORE LOGIC ---

function initApp(childId) {
    activeChildId = childId;

    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = '../index.html';
            return;
        }
        currentUser = user;

        // Inject user info + logout into header
        const header = document.querySelector('header');
        if (header && !document.getElementById('user-info')) {
            const userInfo = document.createElement('div');
            userInfo.id = 'user-info';
            userInfo.innerHTML = `<span>${user.displayName || user.email}</span><button onclick="signOutUser()">Logg ut</button>`;
            header.appendChild(userInfo);
        }

        // Cancel any previous Firestore listener
        if (unsubscribeSnapshot) unsubscribeSnapshot();

        const childRef = db.collection('users').doc(user.uid).collection('children').doc(childId);
        unsubscribeSnapshot = childRef.onSnapshot(doc => {
            if (doc.exists) {
                childData = doc.data();
                if (!childData.tasks) childData.tasks = [];
            } else {
                childData = { balance: 0, tasks: [] };
                childRef.set(childData);
            }
            updateDisplay();
        });

        initWheel(allChildrenTasks[childId]);
    });
}

function saveData() {
    if (db && currentUser) {
        db.collection('users').doc(currentUser.uid).collection('children').doc(activeChildId).set(childData);
    }
}

function updateDisplay() {
    const bankBalance = document.getElementById('bankBalance');
    const tbody = document.querySelector('#taskHistory tbody');

    if (bankBalance) bankBalance.textContent = `${childData.balance} kr`;

    if (tbody) {
        tbody.innerHTML = '';
        childData.tasks.slice().reverse().forEach((task, index) => {
            const tr = document.createElement('tr');
            const actualIndex = childData.tasks.length - 1 - index;
            tr.innerHTML = `
                <td>${task.date}</td>
                <td>${task.description}</td>
                <td>${task.amount} kroner</td>
                <td>
                    <button onclick="editTask(${actualIndex})">Rediger</button>
                    <button onclick="deleteTask(${actualIndex})">Slett</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

function getRandomReward(effort) {
    if (effort === "heavy") {
        return Math.floor(Math.random() * (20 - 8 + 1)) + 8;
    } else {
        return Math.floor(Math.random() * (15 - 5 + 1)) + 5;
    }
}

// PIN for foreldre (du kan endre denne til hva du vil)
const PARENT_PIN = "1234";

function approveTask() {
    if (currentTask) {
        const pinInput = prompt("Skriv inn foreldre-PIN for å godkjenne:");

        if (pinInput !== PARENT_PIN) {
            alert("Feil PIN! Oppgaven ble ikke godkjent.");
            return;
        }

        const amount = getRandomReward(currentTask.effort);
        const taskDescription = currentTask.label;

        if (!childData.tasks) childData.tasks = [];

        childData.balance += amount;
        childData.tasks.push({
            date: new Date().toLocaleDateString(),
            description: taskDescription,
            amount: amount
        });

        saveData();

        const taskStatus = document.getElementById('taskStatus');
        const approveButton = document.getElementById('approveTask');
        if (taskStatus) taskStatus.textContent = `Oppgave godkjent! Du fikk en spill-bonus og tjente ${amount} kroner.`;
        if (approveButton) approveButton.style.display = 'none';

        updateDisplay();
        currentTask = null;
    }
}

function editTask(index) {
    const task = childData.tasks[index];
    const newDescription = prompt("Endre oppgavebeskrivelse:", task.description);
    const newAmount = prompt("Endre beløp:", task.amount);

    if (newDescription !== null && newAmount !== null) {
        childData.balance = childData.balance - parseInt(task.amount) + parseInt(newAmount);
        task.description = newDescription;
        task.amount = parseInt(newAmount);
        saveData();
        updateDisplay();
    }
}

function deleteTask(index) {
    if (confirm("Er du sikker på at du vil slette denne oppgaven?")) {
        const task = childData.tasks[index];
        childData.balance -= parseInt(task.amount);
        childData.tasks.splice(index, 1);
        saveData();
        updateDisplay();
    }
}

// --- D3 SPIN WHEEL LOGIC ---

var padding = { top: 20, right: 40, bottom: 0, left: 0 },
    w = 500 - padding.left - padding.right,
    h = 500 - padding.top - padding.bottom,
    r = Math.min(w, h) / 2,
    rotation = 0,
    oldrotation = 0,
    picked = 100000,
    oldpick = [];

function initWheel(data) {
    var color = d3.scale.category20();
    d3.select('#chart').selectAll("*").remove();

    var svg = d3.select('#chart')
        .append("svg")
        .data([data])
        .attr("width", w + padding.left + padding.right)
        .attr("height", h + padding.top + padding.bottom);

    var container = svg.append("g")
        .attr("class", "chartholder")
        .attr("transform", "translate(" + (w / 2 + padding.left) + "," + (h / 2 + padding.top) + ")");

    var vis = container.append("g");

    var pie = d3.layout.pie().sort(null).value(function (d) { return 1; });
    var arc = d3.svg.arc().outerRadius(r);

    var arcs = vis.selectAll("g.slice")
        .data(pie)
        .enter()
        .append("g")
        .attr("class", "slice");

    arcs.append("path")
        .attr("fill", function (d, i) { return color(i); })
        .attr("d", function (d) { return arc(d); });

    arcs.append("text").attr("transform", function (d) {
        d.innerRadius = 0;
        d.outerRadius = r;
        d.angle = (d.startAngle + d.endAngle) / 2;
        return "rotate(" + (d.angle * 180 / Math.PI - 90) + ")translate(" + (d.outerRadius - 10) + ")";
    })
        .attr("text-anchor", "end")
        .text(function (d, i) {
            return data[i].label;
        });

    container.on("click", () => spin(data, vis, container));

    svg.append("g")
        .attr("transform", "translate(" + (w + padding.left + padding.right) + "," + ((h / 2) + padding.top) + ")")
        .append("path")
        .attr("d", "M-" + (r * .15) + ",0L0," + (r * .05) + "L0,-" + (r * .05) + "Z")
        .style({ "fill": "black" });

    container.append("circle")
        .attr("cx", 0)
        .attr("cy", 0)
        .attr("r", 60)
        .style({ "fill": "white", "cursor": "pointer" });

    container.append("text")
        .attr("x", 0)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .text("SPIN")
        .style({ "font-weight": "bold", "font-size": "30px" });
}

function spin(data, vis, container) {
    container.on("click", null);

    var ps = 360 / data.length,
        rng = Math.floor((Math.random() * 1440) + 360);

    rotation = (Math.round(rng / ps) * ps);

    picked = Math.round(data.length - (rotation % 360) / ps);
    picked = picked >= data.length ? (picked % data.length) : picked;

    if (oldpick.indexOf(picked) !== -1) {
        spin(data, vis, container);
        return;
    } else {
        oldpick.push(picked);
    }

    rotation += 90 - Math.round(ps / 2);

    vis.transition()
        .duration(3000)
        .attrTween("transform", rotTween)
        .each("end", function () {
            onTaskSelected(data[picked]);
            oldrotation = rotation;
            container.on("click", () => spin(data, vis, container));
        });
}

function rotTween(to) {
    var i = d3.interpolate(oldrotation % 360, rotation);
    return function (t) {
        return "rotate(" + i(t) + ")";
    };
}

function onTaskSelected(task) {
    currentTask = task;
    const questionElement = document.querySelector("#question h1");
    const approveButton = document.getElementById('approveTask');
    const taskStatus = document.getElementById('taskStatus');

    if (questionElement) questionElement.textContent = task.question;
    if (approveButton) approveButton.style.display = 'block';
    if (taskStatus) taskStatus.textContent = '';
}

document.addEventListener('DOMContentLoaded', () => {
    const approveBtn = document.getElementById('approveTask');
    if (approveBtn) {
        approveBtn.addEventListener('click', approveTask);
    }
});
