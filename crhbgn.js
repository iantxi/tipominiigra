// ======================
// Lucky Jackpot v2.0
// Часть 1
// ======================

// ---------- Символы ----------

const symbols = [
    { icon: "🍒", chance: 35, multi: 2 },
    { icon: "🍋", chance: 25, multi: 3 },
    { icon: "🍉", chance: 15, multi: 5 },
    { icon: "🍇", chance: 10, multi: 7 },
    { icon: "🔔", chance: 8, multi: 10 },
    { icon: "⭐", chance: 5, multi: 20 },
    { icon: "💎", chance: 1.8, multi: 50 },
    { icon: "7️⃣", chance: 0.2, multi: 150 }
];

// ---------- Элементы ----------

const slot1 = document.getElementById("slot1");
const slot2 = document.getElementById("slot2");
const slot3 = document.getElementById("slot3");

const balanceText = document.getElementById("balance");
const betText = document.getElementById("bet");

const result = document.getElementById("result");

const spinBtn = document.getElementById("spin-btn");
const plusBtn = document.getElementById("AddMoney-btn");
const minusBtn = document.getElementById("minusmoney-btn");
const deleteBtn = document.getElementById("delete-save-btn");

// ---------- Данные ----------

let balance = 1000;
let bet = 10;
let games = 0;
let wins = 0;
let bestWin = 0;

let spinning = false;

// ---------- Загрузка ----------

loadGame();

updateUI();

// ---------- Кнопки ----------

plusBtn.onclick = () => {

    if (spinning) return;

    if (bet < 100)
        bet += 10;

    updateUI();
    saveGame();

};

minusBtn.onclick = () => {

    if (spinning) return;

    if (bet > 10)
        bet -= 10;

    updateUI();
    saveGame();

};

deleteBtn.onclick = () => {

    if (!confirm("Удалить сохранение?"))
        return;

    localStorage.removeItem("casino-save");

    balance = 1000;
    bet = 10;

    updateUI();

};

spinBtn.onclick = spin;

// ---------- Вращение ----------

async function spin() {

    if (spinning) return;

    if (balance < bet) {
        result.textContent = "❌ Недостаточно денег!";
        return;
    }

    spinning = true;
    spinBtn.disabled = true;

    try {

        balance -= bet;
        updateUI();

        result.textContent = "🎰 Крутим...";

        const reel1 = await spinReel(slot1, 1200);
        const reel2 = await spinReel(slot2, 1500);
        const reel3 = await spinReel(slot3, 1800);

        games++;

        checkWin(reel1, reel2, reel3);

        updateUI();
        saveGame();

    } catch (error) {

        console.error(error);
        result.textContent = "Произошла ошибка.";

    } finally {

        spinning = false;
        spinBtn.disabled = false;

    }

}

function checkWin(a, b, c) {

    document.querySelectorAll(".slot")
        .forEach(slot => slot.classList.remove("win"));

    let win = 0;

    // Три одинаковых
    if (a.icon === b.icon && b.icon === c.icon) {

        win = bet * a.multi;

        slot1.classList.add("win");
        slot2.classList.add("win");
        slot3.classList.add("win");

    }
    // Первые две одинаковые
    else if (a.icon === b.icon) {

        win = Math.floor(bet * a.multi / 2);

        slot1.classList.add("win");
        slot2.classList.add("win");

    }
    // Последние две одинаковые
    else if (b.icon === c.icon) {

        win = Math.floor(bet * b.multi / 2);

        slot2.classList.add("win");
        slot3.classList.add("win");

    }
    // Первая и третья одинаковые
    else if (a.icon === c.icon) {

        win = Math.floor(bet * a.multi / 2);

        slot1.classList.add("win");
        slot3.classList.add("win");

    }

    if (win > 0) {

        balance += win;

        wins++;

        if (win > bestWin)
            bestWin = win;

        result.textContent = `🎉 Вы выиграли ${win} монет`;

        setTimeout(() => {
            document.querySelectorAll(".slot")
                .forEach(slot => slot.classList.remove("win"));
        }, 2000);

    } else {

        result.textContent = "😔 Попробуйте ещё раз";

    }

}

// ---------- Один барабан ----------

function spinReel(slot, duration) {

    return new Promise(resolve => {

        slot.classList.add("spinning");

        let symbol = symbols[0];

        const interval = setInterval(() => {

            symbol = randomSymbol();

            slot.textContent = symbol.icon;

        }, 70);

        setTimeout(() => {

            clearInterval(interval);

            slot.classList.remove("spinning");

            resolve(symbol);

        }, duration);

    });

}

// ---------- Случайный символ ----------

function randomSymbol() {

    const random = Math.random() * 100;

    let current = 0;

    for (const symbol of symbols) {

        current += symbol.chance;

        if (random <= current)
            return symbol;
    }

    return symbols[0];

}

// ---------- Интерфейс ----------

function updateUI() {

    balanceText.textContent = balance;

    betText.textContent = bet;

    document.getElementById("games").textContent = games;

    document.getElementById("wins").textContent = wins;

    document.getElementById("best-win").textContent =
        bestWin + " монет";

}

// ---------- Сохранение ----------

function saveGame() {

    const data = {

        balance,
        bet,
        games,
        wins,
        bestWin

    };

    localStorage.setItem(
        "casino-save",
        JSON.stringify(data)
    );

}

// ---------- Загрузка ----------

function loadGame() {

    const save = localStorage.getItem("casino-save");

    if (!save)
        return;

    const data = JSON.parse(save);

    balance = data.balance ?? 1000;

    bet = data.bet ?? 10;

    games = data.games ?? 0;

    wins = data.wins ?? 0;

    bestWin = data.bestWin ?? 0;
}

