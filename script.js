
function checkpassword() {
    const passwordInput = document.getElementById("password");

    if (!passwordInput) return;

    if (passwordInput.value === "19287") {
        window.location.href = "startfinding.html";
    } else {
        alert("รหัสผ่านไม่ถูกต้อง");
        passwordInput.value = "";
    }
}

const API_URL = "https://script.google.com/macros/s/AKfycbxEjrsG60tSNdw4pn_9IDnHoMGq14Eor3HnG5QJdfrRxjtHetITnUnY-ksSv5xeLiUI/exec";

const memberList = document.getElementById("memberlist");

function normalizeID(id) {
    return String(id).trim().replace(/^0+(?=\d)/, "");
}

async function postData(data) {
    const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify(data)
    });

    return await response.json();
}

// สร้างการ์ดสมาชิก
function createMemberCard(row) {
    const memberID = String(row[0]).trim().padStart(2, "0");
    const memberName = String(row[1] || "");

    const card = document.createElement("details");
    card.className = "member-card";
    card.dataset.memberId = memberID;

    card.innerHTML = `
        <summary>
            <h3 class="membername"></h3>
            <span class="expand-icon">+</span>
        </summary>

        <div class="member-content">
            <div class="container">
                <section class="box1">
                    <div class="member-info">
                        <h3>Buddy</h3>

                        <label>Contact</label>
                        <input type="text" data-field="contact">

                        <label>สีที่ชอบ</label>
                        <div class="color-list">
                            <input type="color" data-field="color1">
                            <input type="color" data-field="color2">
                            <input type="color" data-field="color3">
                        </div>

                        <label>ของที่อยากได้ งบ 150 บาท</label>
                        <textarea
                            class="bbtext"
                            data-field="gift"
                            placeholder="กรอกของที่อยากได้ประมาณไหน หรือข้อความที่อยากบอกบัดเดอร์"
                        ></textarea>

                        <button type="button" class="btn-save-member">
                            บันทึกข้อมูล Buddy
                        </button>
                    </div>
                </section>

                <section class="box2">
                    <div class="budder-info">
                        <div class="hint-header">
                            <h3>Budder</h3>

                            <div class="hint-actions">
                                <button type="button" class="btn-add">
                                    + เพิ่มคำใบ้
                                </button>

                                <button type="button" class="btn-save-hint">
                                    บันทึกคำใบ้
                                </button>
                            </div>
                        </div>

                        <div class="hint-list">
                            <p class="hint-empty">กำลังโหลดคำใบ้...</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    `;

    card.querySelector(".membername").textContent =
        memberID + " " + memberName;

    card.querySelector('[data-field="contact"]').value = row[2] || "";
    card.querySelector('[data-field="color1"]').value = row[3] || "#000000";
    card.querySelector('[data-field="color2"]').value = row[4] || "#000000";
    card.querySelector('[data-field="color3"]').value = row[5] || "#000000";
    card.querySelector('[data-field="gift"]').value = row[6] || "";

    card.addEventListener("toggle", function() {
        if (card.open && card.dataset.hintsLoaded !== "true") {
            loadHints(card);
        }
    });

    card.querySelector(".btn-save-member")
        .addEventListener("click", function() {
            saveMember(card);
        });

    card.querySelector(".btn-add")
        .addEventListener("click", function() {
            createNewHint(card);
        });

    card.querySelector(".btn-save-hint")
        .addEventListener("click", function() {
            saveHints(card);
        });

    return card;
}

// โหลดสมาชิกทั้งหมด
async function loadMembers() {
    try {
        const response = await fetch(API_URL);
        const members = await response.json();

        memberList.innerHTML = "";

        const rows = members.slice(1);

        rows.forEach(function(row) {
            if (!row[0] || !row[1]) return;

            const card = createMemberCard(row);
            memberList.appendChild(card);
        });

        console.log("โหลดสมาชิกสำเร็จ:", rows.length);

    } catch (error) {
        console.error("โหลดสมาชิกไม่สำเร็จ:", error);

        memberList.innerHTML =
            '<p class="error-message">โหลดรายชื่อสมาชิกไม่สำเร็จ</p>';
    }
}

// บันทึกข้อมูล Buddy
async function saveMember(card) {
    const memberID = card.dataset.memberId;
    const button = card.querySelector(".btn-save-member");

    const data = {
        action: "updateMember",
        memberID: memberID,
        contact: card.querySelector('[data-field="contact"]').value,
        color1: card.querySelector('[data-field="color1"]').value,
        color2: card.querySelector('[data-field="color2"]').value,
        color3: card.querySelector('[data-field="color3"]').value,
        gift: card.querySelector('[data-field="gift"]').value
    };

    button.disabled = true;
    button.textContent = "กำลังบันทึก...";

    try {
        const result = await postData(data);

        if (result.status === "success") {
            alert("บันทึกข้อมูล Buddy เรียบร้อยแล้ว");
        } else {
            alert("บันทึกไม่สำเร็จ: " + result.message);
        }

    } catch (error) {
        console.error(error);
        alert("เกิดข้อผิดพลาดในการบันทึก");

    } finally {
        button.disabled = false;
        button.textContent = "บันทึกข้อมูล Buddy";
    }
}

// สร้างกล่องคำใบ้
function createHintElement(card, hintText = "", hintID = null) {
    const hintItem = document.createElement("div");
    hintItem.className = "hint-item";

    if (hintID) {
        hintItem.dataset.hintId = hintID;
    }

    const top = document.createElement("div");
    top.className = "hint-item-top";

    const label = document.createElement("span");
    label.className = "hint-number";
    label.textContent = hintID ? "คำใบ้ที่บันทึกแล้ว" : "คำใบ้ใหม่";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn-delete";
    deleteButton.textContent = "ลบคำใบ้";

    const textarea = document.createElement("textarea");
    textarea.placeholder = "กรอกคำใบ้ตรงนี้";
    textarea.value = hintText;
    textarea.readOnly = Boolean(hintID);

    top.appendChild(label);
    top.appendChild(deleteButton);

    hintItem.appendChild(top);
    hintItem.appendChild(textarea);

    // ลบคำใบ้
    deleteButton.addEventListener("click", async function() {

        // คำใบ้ใหม่ที่ยังไม่ได้บันทึก
        if (!hintID) {
            hintItem.remove();
            updateHintEmpty(card);
            return;
        }

        // คำใบ้ที่บันทึกแล้ว ลบจาก Google Sheets ทันที
        deleteButton.disabled = true;
        deleteButton.textContent = "กำลังลบ...";

        try {
            const result = await postData({
                action: "deleteHint",
                hintID: hintID
            });

            if (result.status === "success") {
                hintItem.remove();
                updateHintEmpty(card);
            } else {
                throw new Error(result.message);
            }

        } catch (error) {
            console.error(error);
            alert("ลบคำใบ้ไม่สำเร็จ");

            deleteButton.disabled = false;
            deleteButton.textContent = "ลบคำใบ้";
        }
    });

    return hintItem;
}

// เพิ่มคำใบ้ใหม่
function createNewHint(card) {
    const hintList = card.querySelector(".hint-list");
    const empty = hintList.querySelector(".hint-empty");

    if (empty) empty.remove();

    const hintItem = createHintElement(card);
    hintList.appendChild(hintItem);

    hintItem.querySelector("textarea").focus();
}

// แสดงข้อความเมื่อไม่มีคำใบ้
function updateHintEmpty(card) {
    const hintList = card.querySelector(".hint-list");

    if (hintList.querySelectorAll(".hint-item").length === 0) {
        hintList.innerHTML =
            '<p class="hint-empty">ยังไม่มีคำใบ้</p>';
    }
}

// โหลดคำใบ้เก่า
async function loadHints(card) {
    const memberID = card.dataset.memberId;
    const hintList = card.querySelector(".hint-list");

    try {
        const response = await fetch(
            API_URL + "?type=hints&memberID=" +
            encodeURIComponent(memberID)
        );

        const hints = await response.json();

        hintList.innerHTML = "";

        hints.forEach(function(hint) {
            const item = createHintElement(
                card,
                hint.hintText,
                hint.hintID
            );

            hintList.appendChild(item);
        });

        updateHintEmpty(card);
        card.dataset.hintsLoaded = "true";

        console.log("โหลดคำใบ้สำเร็จ:", memberID, hints.length);

    } catch (error) {
        console.error("โหลดคำใบ้ไม่สำเร็จ:", error);

        hintList.innerHTML =
            '<p class="error-message">โหลดคำใบ้ไม่สำเร็จ</p>';
    }
}

// บันทึกคำใบ้ใหม่
async function saveHints(card) {
    const memberID = card.dataset.memberId;
    const hintList = card.querySelector(".hint-list");
    const button = card.querySelector(".btn-save-hint");

    const newHints = [];

    hintList.querySelectorAll(".hint-item").forEach(function(item) {
        const textarea = item.querySelector("textarea");

        if (!item.dataset.hintId && textarea.value.trim() !== "") {
            newHints.push(textarea.value.trim());
        }
    });

    if (newHints.length === 0) {
        alert("ยังไม่มีคำใบ้ใหม่");
        return;
    }

    button.disabled = true;
    button.textContent = "กำลังบันทึก...";

    try {
        const result = await postData({
            action: "addHint",
            memberID: memberID,
            hints: newHints
        });

        if (result.status === "success") {
            alert("บันทึกคำใบ้เรียบร้อยแล้ว");
            await loadHints(card);
        } else {
            throw new Error(result.message);
        }

    } catch (error) {
        console.error(error);
        alert("บันทึกคำใบ้ไม่สำเร็จ");

    } finally {
        button.disabled = false;
        button.textContent = "บันทึกคำใบ้";
    }
}

// เริ่มต้นระบบ
loadMembers();
