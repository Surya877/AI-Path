const messagesDiv = document.getElementById("messages");

const input = document.getElementById("text-input");

const sendBtn = document.getElementById("send-btn");

const startBtn = document.getElementById("start-btn");

const quickRepliesDiv = document.getElementById("quick-replies");

let step = 0;

let chatData = {};

const subjects = ["Python 🐍", "Web Dev 🌐", "DSA 📚", "AI/ML 🤖"];

const goals = ["Short-term 🎯", "Long-term 🚀"];

const hoursOptions = ["5", "10", "15", "20"];

function addMessage(text, sender="bot") {

    const msgDiv = document.createElement("div");

    msgDiv.className = "message " + sender;

    const bubble = document.createElement("div");

    bubble.className = "bubble";

    const time = new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});

    bubble.innerHTML = `${text}<br><span style="font-size:10px;color:gray">${time}</span>`;

    msgDiv.appendChild(bubble);

    messagesDiv.appendChild(msgDiv);

    messagesDiv.scrollTop = messagesDiv.scrollHeight;

}

function showTyping() {

    const typingDiv = document.createElement("div");

    typingDiv.className = "message bot";

    const bubble = document.createElement("div");

    bubble.className = "bubble typing";

    bubble.innerText = "AI is typing...";

    typingDiv.appendChild(bubble);

    messagesDiv.appendChild(typingDiv);

    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    return typingDiv;

}

function showQuickButtons(options, callback) {

    quickRepliesDiv.innerHTML = "";

    options.forEach(opt => {

        const btn = document.createElement("button");

        btn.className = "qbtn";

        btn.innerText = opt;

        btn.onclick = () => {

            addMessage(opt, "user");

            callback(opt);

            quickRepliesDiv.innerHTML = "";

        };

        quickRepliesDiv.appendChild(btn);

    });

}

function nextStep(answer){

    if(step===0){

        chatData.subject = answer.replace(/[^a-zA-Z]/g,"");

        addMessage("Cool choice! You picked " + answer, "bot");

        showQuickButtons(goals,nextStep);

        step++;

    } else if(step===1){

        chatData.goal_type = answer.toLowerCase();

        addMessage("Got it! Goal set to " + answer, "bot");

        showQuickButtons(hoursOptions,nextStep);

        step++;

    } else if(step===2){

        chatData.hours_per_week = answer;

        addMessage("Perfect! " + answer + " hrs/week", "bot");

        addMessage("Any preferred learning style? (Optional)", "bot");

        quickRepliesDiv.innerHTML="";

        step++;

    } else if(step===3){

        chatData.learning_style = answer || "None";

        addMessage("Generating your personalized learning plan...", "bot");

        generatePlan();

        step++;

    }

}

function generatePlan(){

    const typingDiv = showTyping();

    fetch("/api/generate_plan", {

        method:"POST",

        headers: {"Content-Type":"application/json"},

        body: JSON.stringify(chatData)

    })

    .then(res=>res.json())

    .then(res=>{

        messagesDiv.removeChild(typingDiv);

        if(res.ok){

            const plan = res.plan;

            addMessage("✨ " + plan.summary, "bot");

            addMessage("📌 Steps:\n" + plan.steps.map(s=>`${s.title} — ${s.weeks} weeks`).join("\n"), "bot");

            addMessage("🔗 Resources:\n" + plan.resources.map(r=>`${r.title}: ${r.url}`).join("\n"), "bot");

        } else addMessage("⚠️ Error generating plan", "bot");

    })

    .catch(()=>{

        messagesDiv.removeChild(typingDiv);

        addMessage("⚠️ API failed. Please try again later.", "bot");

    });

}

sendBtn.onclick = () => {

    const question = input.value.trim();

    if(!question) return;

    addMessage(question, "user");

    input.value = "";

    if(step <=3) return nextStep(question);

    const typingDiv = showTyping();

    fetch("/api/chat", {

        method:"POST",

        headers: {"Content-Type":"application/json"},

        body: JSON.stringify({question})

    })

    .then(res=>res.json())

    .then(res=>{

        messagesDiv.removeChild(typingDiv);

        if(res.ok) addMessage(res.answer, "bot");

        else addMessage("⚠️ Error getting response", "bot");

    })

    .catch(()=>{

        messagesDiv.removeChild(typingDiv);

        addMessage("⚠️ Something went wrong", "bot");

    });

};

startBtn.onclick = () => {

    addMessage("👋 Hey! Let's create your learning path. Pick a subject:", "bot");

    showQuickButtons(subjects,nextStep);

    startBtn.style.display="none";

};