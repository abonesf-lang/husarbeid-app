// Centralized logic for the Hjemme-oppgaver app
let childData = { balance: 0, tasks: [] };
let currentTask = null;
let activeChildId = null;
let database = null;

// --- FIREBASE CONFIGURATION ---
// Brukeren må lime inn sin egen konfigurasjon her
const firebaseConfig = {
    apiKey: "AIzaSyBbiHUfTR0WqpH08QvT0-ymzUbqA-VwH8w",
    authDomain: "hjemme-oppgaver.firebaseapp.com",
    databaseURL: "https://hjemme-oppgaver-default-rtdb.europe-west1.firebasedatabase.app/",
    projectId: "hjemme-oppgaver",
    storageBucket: "hjemme-oppgaver.firebasestorage.app",
    messagingSenderId: "671248236412",
    appId: "1:671248236412:web:084f5238ee78743df4eef9",
    measurementId: "G-GCS9B93S8D"
};

// Initialiser Firebase
try {
    if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "DIN_API_KEY") {
        firebase.initializeApp(firebaseConfig);
        database = firebase.database();
        console.log("Firebase initialized successfully");
    }
} catch (e) {
    console.error("Firebase initialization failed:", e);
}

// Task configuration for all children
const allChildrenTasks = {
    'elias': [
        { "label": "Vaske opp", "value": 1, "question": "Tjen 10 kroner ved å vaske opp" },
        { "label": "Laste/losse oppvaskmaskin", "value": 2, "question": "Tjen 10 kroner ved å laste/losse oppvaskmaskinen" },
        { "label": "Lage mat", "value": 3, "question": "Tjen 10 kroner ved å lage eller forberede måltider" },
        { "label": "Pakke lunsj", "value": 4, "question": "Tjen 10 kroner ved å pakke lunsjer" },
        { "label": "Støvsuge kjøkken", "value": 5, "question": "Tjen 10 kroner ved å feie eller støvsuge kjøkkenet" },
        { "label": "Ta ut søpla", "value": 8, "question": "Tjen 10 kroner ved å ta ut søpla" },
        { "label": "Rydde benker", "value": 9, "question": "Tjen 10 kroner ved å rydde benkene" },
        { "label": "Rede senga", "value": 10, "question": "Tjen 10 kroner ved å re sengen" },
        { "label": "Vanne planter", "value": 21, "question": "Tjen 10 kroner ved å vanne plantene" },
        { "label": "Tørke støv", "value": 13, "question": "Tjen 10 kroner ved å tørke støv" },
        { "label": "Moppe gulv", "value": 12, "question": "Tjen 10 kroner ved å moppe gulv" },
        { "label": "Rydde rommet", "value": 39, "question": "Tjen 10 kroner ved å rydde rommet" }
    ],
    'alma': [
        { "label": "Vaske opp", "value": 1, "question": "Tjen 10 kroner ved å vaske opp" },
        { "label": "Laste/losse oppvaskmaskin", "value": 2, "question": "Tjen 10 kroner ved å laste/losse oppvaskmaskinen" },
        { "label": "Pakke lunsj", "value": 4, "question": "Tjen 10 kroner ved å pakke lunsjer" },
        { "label": "Støvsuge kjøkken", "value": 5, "question": "Tjen 10 kroner ved å feie eller støvsuge kjøkkenet" },
        { "label": "Ta ut søpla", "value": 8, "question": "Tjen 10 kroner ved å ta ut søpla" },
        { "label": "Rydde benker", "value": 9, "question": "Tjen 10 kroner ved å rydde benkene" },
        { "label": "Rede senga", "value": 10, "question": "Tjen 10 kroner ved å re sengen" },
        { "label": "Vanne planter", "value": 21, "question": "Tjen 10 kroner ved å vanne plantene" },
        { "label": "Tørke støv", "value": 13, "question": "Tjen 10 kroner ved å tørke støv" },
        { "label": "Rydde rommet", "value": 39, "question": "Tjen 10 kroner ved å rydde rommet" }
    ],
    'ola': [
        { "label": "Rydde leker", "value": 1, "question": "Ola kan rydde bort lekene" },
        { "label": "Vanne planter", "value": 4, "question": "Ola får hjelp til å vanne plantene" },
        { "label": "Bøker i hylle", "value": 5, "question": "Ola plukker opp bøker og setter dem i hylla" },
        { "label": "Kos", "value": 7, "question": "Ola får kos" },
        { "label": "Klem", "value": 8, "question": "Ola får en god klem" },
        { "label": "Snuggle", "value": 9, "question": "Ola får snuggle" },
        { "label": "Klær i kurv", "value": 11, "question": "Ola legger klær i skittentøyskurven" },
        { "label": "Tørke støv nede", "value": 12, "question": "Ola tørker støv av lave hyller" },
        { "label": "Hjelpe med varer", "value": 13, "question": "Ola hjelper til med dagligvarer" },
        { "label": "Sortere bestikk", "value": 14, "question": "Ola hjelper til å sortere bestikk" }
    ],
    'klara': [
        { "label": "Kos", "value": 1, "question": "Klara får kos" },
        { "label": "Klem", "value": 2, "question": "Klara får en god klem" },
        { "label": "Snuggle", "value": 3, "question": "Klara får snuggle" },
        { "label": "Masse klemmer", "value": 4, "question": "Klara får masse klemmer" },
        { "label": "Bli holdt", "value": 5, "question": "Klara får bli holdt" },
        { "label": "Kjærlighet", "value": 7, "question": "Klara får kjærlighet" },
        { "label": "Fangtid", "value": 8, "question": "Klara får tid på fanget" },
        { "label": "Varme klemmer", "value": 9, "question": "Klara får varme klemmer" },
        { "label": "Verdsatt", "value": 10, "question": "Klara blir verdsatt" }
    ]
};

// --- CORE DATA & LOCALSTORAGE LOGIC ---

function initApp(childId) {
    activeChildId = childId;

    // Last LocalStorage først som fallback
    childData = JSON.parse(localStorage.getItem(childId)) || { balance: 0, tasks: [] };

    // Hvis Firebase er oppsatt, lytt på endringer
    if (database) {
        const childRef = database.ref('children/' + childId);
        childRef.on('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                childData = data;
                if (!childData.tasks) childData.tasks = [];
                localStorage.setItem(childId, JSON.stringify(childData));
                updateDisplay();
            }
        });
    }

    // Initialiser D3 hjulet
    initWheel(allChildrenTasks[childId]);
    updateDisplay();
}

function saveData() {
    localStorage.setItem(activeChildId, JSON.stringify(childData));
    if (database) {
        database.ref('children/' + activeChildId).set(childData);
    }
}

function updateDisplay() {
    const balanceDisplay = document.getElementById('balance');
    const bankBalance = document.getElementById('bankBalance');
    const tbody = document.querySelector('#taskHistory tbody');

    if (balanceDisplay) balanceDisplay.textContent = `Total saldo: ${childData.balance} kroner`;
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

function approveTask() {
    if (currentTask) {
        const amount = 10;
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
        if (taskStatus) taskStatus.textContent = `Oppgave godkjent! Du har tjent ${amount} kroner.`;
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
    oldpick = [],
    color = d3.scale.category20();

function initWheel(data) {
    d3.select('#chart').selectAll("*").remove(); // Clear existing wheel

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

    // Pointer
    svg.append("g")
        .attr("transform", "translate(" + (w + padding.left + padding.right) + "," + ((h / 2) + padding.top) + ")")
        .append("path")
        .attr("d", "M-" + (r * .15) + ",0L0," + (r * .05) + "L0,-" + (r * .05) + "Z")
        .style({ "fill": "black" });

    // Center button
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

// Add event listener for approve button when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const approveBtn = document.getElementById('approveTask');
    if (approveBtn) {
        approveBtn.addEventListener('click', approveTask);
    }
});
