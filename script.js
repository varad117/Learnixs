
window.onload = () => {
  const backBtn = document.getElementById("backBtn");
  const levelContent = document.getElementById("levelContent");
  const sectionTitle = document.getElementById("sectionTitle");

  let currentSubject = "";

  // ✅ Digests (Google Drive PDFs)
  const digestLinks = {
    "Class 4": {
      "EVS Part-1": "https://drive.google.com/file/d/1abc123/view?usp=drive_link",
      "EVS Part-2": "https://drive.google.com/file/d/1def456/view?usp=drive_link",
      "Marathi": "https://drive.google.com/file/d/1ghi789/view?usp=drive_link",
      "English": "https://drive.google.com/file/d/1jkl000/view?usp=drive_link",
      "Mathematics": "https://drive.google.com/file/d/1mno111/view?usp=drive_link",
      "Hindi": "https://drive.google.com/file/d/1pqr222/view?usp=drive_link"
    },
    "Class 5": {
      "Marathi": "https://drive.google.com/file/d/1stu333/view?usp=drive_link",
      "English": "https://drive.google.com/file/d/1vwx444/view?usp=drive_link",
      "Hindi": "https://drive.google.com/file/d/1yzA555/view?usp=drive_link",
      "Mathematics": "https://drive.google.com/file/d/123B666/view?usp=drive_link",
      "EVS Part-1": "https://drive.google.com/file/d/124C777/view?usp=drive_link",
      "EVS Part-2": "https://drive.google.com/file/d/125D888/view?usp=drive_link"
    },
    // 👉 Continue with Class 6–10 digests drive links
  };

  // ✅ Textbooks (Google Drive PDFs)
  const textbookLinks = {
    "Class 4": {
      "EVS Part1": "https://drive.google.com/file/d/1fjpxgbGWBhkpqla895brwLzbgO_RV0bw/view?usp=drive_link",
      "EVS Part2": "https://drive.google.com/file/d/13VvTewXS1P7xS-b3oHnceSKMY7EOyPzi/view?usp=drive_link",
      "Marathi": "https://drive.google.com/file/d/1J1sHzlQ1lYHuVdq5qSfzPMiQoD8goSLW/view?usp=drive_link",
      "English": "https://drive.google.com/file/d/1xYfHN-9mRzhgDXtv0k1iktBKTcBiz_tA/view?usp=drive_link",
      "Mathematics": "https://drive.google.com/file/d/1fu8AuZJAvCuJofEDCndo4zKfBc8ZqZy_/view?usp=drive_link",
      "Hindi": "https://drive.google.com/file/d/18XSQZkw4HwPwT84kNbIHpQmGhUbujujA/view?usp=drive_link"
    },
    // 👉 Continue with Class 5–10 textbooks drive links
  };

  // ✅ PYQs (Google Drive PDFs)
  const pyqLinks = {
    "Class 10 PYQ": {
      "Marathi": {
        "2021": "",
        "2022": "https://drive.google.com/file/d/1GAJxEM5VHNXIVsYr8FX_3lngmOEeFxn1/view?usp=drive_link",
        "2023": "",
        "2024": "https://drive.google.com/file/d/11gQp5QO1wAt_uT7Jiad9Hpjq6VkHVqB_/view?usp=drive_link",
        "2025": "https://drive.google.com/file/d/1mQR6rUmpnLQERDqUOvIyE6VCisevBblo/view?usp=drive_link"
      },
      // 👉 Continue with English, Science, etc.
    }
  };

  // ✅ Common: open PDF in new tab
  function openPDF(link) {
    if (!link) {
      alert("Link not available yet.");
      return;
    }
    window.open(link, "_blank");
  }

  // ✅ Main Menu
  function showMainOptions() {
    sectionTitle.textContent = "Select Resource Type";
    levelContent.innerHTML = "";
    backBtn.style.display = "none";

    const row = document.createElement("div");
    row.className = "class-row";

    const digestBtn = document.createElement("button");
    digestBtn.textContent = "📖 Digests";
    digestBtn.className = "btn-shared";
    digestBtn.onclick = () => showDigestClasses();

    const txtBtn = document.createElement("button");
    txtBtn.textContent = "📚 Textbooks";
    txtBtn.className = "btn-shared";
    txtBtn.onclick = () => showTextbookClasses();

    const pyqBtn = document.createElement("button");
    pyqBtn.textContent = "📄 PYQs";
    pyqBtn.className = "btn-shared";
    pyqBtn.onclick = () => showPYQSubjects();

    row.appendChild(digestBtn);
    row.appendChild(txtBtn);
    row.appendChild(pyqBtn);
    levelContent.appendChild(row);
  }

  // ✅ Digests
  function showDigestClasses() {
    sectionTitle.textContent = "Select Class (Digests)";
    levelContent.innerHTML = "";
    backBtn.style.display = "inline-block";

    const row = document.createElement("div");
    row.className = "class-row";

    Object.keys(digestLinks).forEach(cls => {
      const btn = document.createElement("button");
      btn.textContent = cls;
      btn.className = "btn-shared";
      btn.onclick = () => showDigestSubjects(cls);
      row.appendChild(btn);
    });

    levelContent.appendChild(row);
  }

  function showDigestSubjects(cls) {
    sectionTitle.textContent = `${cls} – Digest Subjects`;
    levelContent.innerHTML = "";

    const row = document.createElement("div");
    row.className = "class-row";

    const subjects = digestLinks[cls];
    Object.keys(subjects).forEach(sub => {
      const btn = document.createElement("button");
      btn.textContent = sub;
      btn.className = "btn-shared";
      btn.onclick = () => openPDF(subjects[sub]);
      row.appendChild(btn);
    });

    levelContent.appendChild(row);
  }

  // ✅ Textbooks
  function showTextbookClasses() {
    sectionTitle.textContent = "Select Class (Textbooks)";
    levelContent.innerHTML = "";
    backBtn.style.display = "inline-block";

    const row = document.createElement("div");
    row.className = "class-row";

    Object.keys(textbookLinks).forEach(cls => {
      const btn = document.createElement("button");
      btn.textContent = cls;
      btn.className = "btn-shared";
      btn.onclick = () => showTextbookSubjects(cls);
      row.appendChild(btn);
    });

    levelContent.appendChild(row);
  }

  function showTextbookSubjects(cls) {
    sectionTitle.textContent = `${cls} – Textbook Subjects`;
    levelContent.innerHTML = "";

    const row = document.createElement("div");
    row.className = "class-row";

    const subjects = textbookLinks[cls];
    Object.keys(subjects).forEach(sub => {
      const btn = document.createElement("button");
      btn.textContent = sub;
      btn.className = "btn-shared";
      btn.onclick = () => openPDF(subjects[sub]);
      row.appendChild(btn);
    });

    levelContent.appendChild(row);
  }

  // ✅ PYQs
  function showPYQSubjects() {
    sectionTitle.textContent = "Class 10 – Select Subject (PYQs)";
    levelContent.innerHTML = "";
    backBtn.style.display = "inline-block";

    const row = document.createElement("div");
    row.className = "class-row";

    Object.keys(pyqLinks["Class 10 PYQ"]).forEach(sub => {
      const btn = document.createElement("button");
      btn.textContent = sub;
      btn.className = "btn-shared";
      btn.onclick = () => showPYQYears(sub);
      row.appendChild(btn);
    });

    levelContent.appendChild(row);
  }

  function showPYQYears(subject) {
    sectionTitle.textContent = `${subject} – Select Year`;
    levelContent.innerHTML = "";
    currentSubject = subject;

    const row = document.createElement("div");
    row.className = "class-row";

    const years = ["2021", "2022", "2023", "2024", "2025"];
    years.forEach(year => {
      const btn = document.createElement("button");
      btn.textContent = year;
      btn.className = "btn-shared";
      btn.onclick = () => {
        const link = pyqLinks["Class 10 PYQ"][subject][year];
        openPDF(link);
      };
      row.appendChild(btn);
    });

    levelContent.appendChild(row);
  }

  // ✅ Back button always goes to main options
  backBtn.onclick = () => showMainOptions();

  // ✅ Start with main menu
  showMainOptions();
};
</script>



// Full textbooks object (unchanged)
const textbooks = { 
  "Class 4": { "EVS Part1": "https://drive.google.com/file/d/1fjpxgbGWBhkpqla895brwLzbgO_RV0bw/view?usp=drive_link", "EVS Part2": "https://drive.google.com/file/d/13VvTewXS1P7xS-b3oHnceSKMY7EOyPzi/view?usp=drive_link", Marathi: "https://drive.google.com/file/d/1J1sHzlQ1lYHuVdq5qSfzPMiQoD8goSLW/view?usp=drive_link", English: "https://drive.google.com/file/d/1xYfHN-9mRzhgDXtv0k1iktBKTcBiz_tA/view?usp=drive_link", Mathematics: "https://drive.google.com/file/d/1fu8AuZJAvCuJofEDCndo4zKfBc8ZqZy_/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/18XSQZkw4HwPwT84kNbIHpQmGhUbujujA/view?usp=drive_link" },
  "Class 5": { Marathi: "https://drive.google.com/file/d/18kD50zv2lWAlSWQytkiaq5zZXJSSk5jO/view?usp=drive_link", English: "https://drive.google.com/file/d/1kaERRK9VWEO04YAMjNSV5s2lK5QMSBKx/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/18gdBIk5XFtWgEBKslXVQHhd-tYlzTThg/view?usp=drive_link", Mathematics: "https://drive.google.com/file/d/1YEDE-z9567RxsBi0NU9F6EvJz9_BkdMF/view?usp=drive_link", "EVS Part1": "https://drive.google.com/file/d/1QDXFnqI_XZnE_J1nS17mG9fQxI3BOGsH/view?usp=drive_link", "EVS Part2": "https://drive.google.com/file/d/11emC2m-jKiVyRJh4vi8P2G-wrF_v2GL-/view?usp=drive_link" },
  "Class 6": { Marathi: "https://drive.google.com/file/d/1CgPLdNJy_H7INuInUobz0YYbMIPuEGi2/view?usp=drive_link", Mathematics: "https://drive.google.com/file/d/1ytZMbjSP3sq-AALWqisPL8f4S0Ws2F8k/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/1TJ3AyNPtGaFzAwaCv6V4Lf8NasFntEeo/view?usp=drive_link", English: "https://drive.google.com/file/d/1dr13fLX8nLmBK0Z73pRLU7QKNqWFZFNO/view?usp=drive_link", "General Science": "https://drive.google.com/file/d/1n_xSfb5JRelhHTQAhqNgk7rBijpUPBi_/view?usp=drive_link", "History and Civics": "https://drive.google.com/file/d/1GXp5bYcrdGB-vgcy8dGoTveD6g72OHkd/view?usp=drive_link", Geography: "https://drive.google.com/file/d/1glQLePIT7dDx2HZ84AzGq_4VNPNqy_tJ/view?usp=drive_link" },
  "Class 7": { Marathi: "https://drive.google.com/file/d/1Jlb8okeE4IEQlvb51KprR2q8vPEIup2I/view?usp=drive_link", Mathematics: "https://drive.google.com/file/d/19AfLXFJvfSSXKQ-SPKjo5LuxTXK6Dl3Z/view?usp=drive_link", English: "https://drive.google.com/file/d/1RZeEV5mLnBtGu-w6bT3N1IdYx7E1_hEG/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/1HgmBCxhvGZwRREWPCmoyOWKEi-j-WMgm/view?usp=drive_link", "General Science": "https://drive.google.com/file/d/1FF5dR2NyQBCsCRJDsqgwdPBxXOI8pPOh/view?usp=drive_link", "History and Civics": "https://drive.google.com/file/d/14NxF6JXHITx9P1Qr2rRNr0FPo8ahMc49/view?usp=drive_link", Geography: "https://drive.google.com/file/d/19a2YlWwiK8TmMK_EkdJusbIHbwSFN2Tn/view?usp=drive_link" },
  "Class 8": { Marathi: "https://drive.google.com/file/d/1mnfIh_ZfsF5yLIDcbyTOmEZvqXeelrsk/view?usp=drive_link", Mathematics: "https://drive.google.com/file/d/1PZfk1IBU_3dqK1uk8KjhXnE2D1slHvV5/view?usp=drive_link", English: "https://drive.google.com/file/d/1VD3hvYjeaNo539-5frl3rsdX6tZ9dcWD/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/1WppP5PurbJKunqruliedGPBgP0xxnNmf/view?usp=drive_link", "General Science": "https://drive.google.com/file/d/1llXtAN9w_7Z6bn22VGXYKWx-yfMffDfY/view?usp=drive_link", "History and Civics": "https://drive.google.com/file/d/1cgnGUr60e81bFnn_8rBdisU78jGNAECM/view?usp=drive_link", Geography: "https://drive.google.com/file/d/1WyOPkfR4aHBKqW6nOXcF-zRZMKbqdGWh/view?usp=drive_link" },
  "Class 9": { Marathi: "https://drive.google.com/file/d/1LyvTfriD3GBSQY5i4waHh3ZYBQabwFNw/view?usp=drive_link", "Mathematics Part-1": "https://drive.google.com/file/d/1QB-l98ApbEk4EZjPcgOM1GWkNAD42ZDI/view?usp=drive_link", "Mathematics Part-2": "https://drive.google.com/file/d/1aOmuuLgWSCcHo4bQhjr2947EhVMrpLjf/view?usp=drive_link", English: "https://drive.google.com/file/d/1BoeZatqQu-cqITixexPtUDBzKrdhRTk5/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/1uI5Afnk3dSCHBkGIhh9QRZCL6cOhKApL/view?usp=drive_link", "Science and Technology": "https://drive.google.com/file/d/1qCa19sV2-9o3--TkbcC23Th5pxB1LUK6/view?usp=drive_link", "History and Civics": "https://drive.google.com/file/d/15LpyhoKH-7acRLdTei8Fnh7Me3xyqIyL/view?usp=drive_link", Geography: "https://drive.google.com/file/d/1tgitNu3TpNx2AyVGHQketxefuU9cgeLw/view?usp=drive_link" },
  "Class 10": { Marathi: "https://drive.google.com/file/d/1pOMl1sxm-1hGd7SVEPZ1wIEKmL64sJAw/view?usp=drive_link", "Mathematics Part-1": "https://drive.google.com/file/d/1hQvi7wdwlCKwqIcbvu3DIyblf-JhDDcs/view?usp=drive_link", "Mathematics Part-2": "https://drive.google.com/file/d/1E7MD3MO2KbStJykxzeRMLixbPy60kDEm/view?usp=drive_link", English: "https://drive.google.com/file/d/1-vSsCepvPsg1RDld0GW24mIANxTJffxC/view?usp=drive_link", Hindi: "https://drive.google.com/file/d/1mURZRJ9qz3BQsQnBqQDI2tBWkRyDgLQ2/view?usp=drive_link", "Science and Technology Part-1": "https://drive.google.com/file/d/1nICINY_Rh_mlVRUZ6QOQUTld1XID-GOD/view?usp=drive_link", "Science and Technology Part-2": "https://drive.google.com/file/d/12ABab_H5rS2wNV4L9DkSzZDlpN6H_QV7/view?usp=drive_link", "History and Civics": "https://drive.google.com/file/d/1xmMPvx9Onopz32jWlYjLXtu8VLTeihXt/view?usp=drive_link", Geography: "https://drive.google.com/file/d/1y50DTqSoBTvu7zkpFlTheF4jWXeNuhiD/view?usp=drive_link" }
};

const levelContent = document.getElementById("levelContent");
const backBtn = document.getElementById("backBtn");
const sectionTitle = document.getElementById("sectionTitle");

let currentPage = "home"; // State 1: 'home' (Classes list), State 2: 'subjects' (Subjects list)

function showClasses() {
  sectionTitle.textContent = "Select Class";
  levelContent.innerHTML = "";
  currentPage = "home";
  
  // **CHANGE 1: Enable the button here for the first time**
  backBtn.disabled = false;
  
  // **CHANGE 2: Set the click action to go to the external index page**
  backBtn.onclick = () => {
    // Navigate to the index page (assuming it's named index.html)
    window.location.href = 'index.html'; 
  };
  
  const row = document.createElement("div");
  row.className = "class-row";

  Object.keys(textbooks).forEach(cls => {
    const btn = document.createElement("button");
    btn.textContent = cls;
    btn.className = "btn-shared";
    btn.onclick = () => showSubjects(cls);
    row.appendChild(btn);
  });

  levelContent.appendChild(row);
}

function showSubjects(cls) {
  sectionTitle.textContent = cls + " - Subjects";
  levelContent.innerHTML = "";
  currentPage = "subjects";
  backBtn.disabled = false; // The button is always enabled here
  
  // **CHANGE 3: Set the click action to go back to the Classes view**
  backBtn.onclick = () => {
    showClasses(); // This takes you back to the list of Classes within this page
  };

  const row = document.createElement("div");
  row.className = "class-row";

  Object.keys(textbooks[cls]).forEach(sub => {
    const btn = document.createElement("button");
    btn.textContent = sub;
    btn.className = "btn-shared";
    btn.onclick = () => window.open(textbooks[cls][sub], "_blank");
    row.appendChild(btn);
  });

  levelContent.appendChild(row);
}

// The old backBtn.onclick is removed and moved inside showClasses and showSubjects
// The initial call remains the same
showClasses();

<script>
  function isValidGmail(email) {
    // Regex: must end with @gmail.com
    const gmailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return gmailPattern.test(email);
  }

  function loginUser(event){
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("password").value.trim();

    if(!isValidGmail(email)){
      alert("Please enter a valid Gmail address (example@gmail.com).");
      return false;
    }

    if(email && pass){
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("userEmail", email);
      alert("Login successful!");
      window.location.href="index.html";
    } else {
      alert("Enter email and password.");
    }
  }

  function signupUser(event){
    event.preventDefault();
    const name = document.getElementById("newName").value.trim();
    const email = document.getElementById("newEmail").value.trim();
    const pass = document.getElementById("newPassword").value.trim();

    if(!isValidGmail(email)){
      alert("Only Gmail accounts are allowed (example@gmail.com).");
      return false;
    }

    if(name && email && pass){
      alert("Account created! Now login.");
      showLogin();
    } else {
      alert("Fill all fields.");
    }
  }

  function showSignup(){
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("signupForm").style.display = "block";
    document.getElementById("linksLogin").style.display = "none";
    document.getElementById("linksSignup").style.display = "block";
    document.getElementById("formTitle").innerText = "Sign Up";
  }

  function showLogin(){
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("signupForm").style.display = "none";
    document.getElementById("linksLogin").style.display = "block";
    document.getElementById("linksSignup").style.display = "none";
    document.getElementById("formTitle").innerText = "Login";
  }
</script>

let otpToken = null;

async function sendOtp() {
  const email = document.getElementById("newEmail").value.trim();
  if(!email) return alert("Enter email");

  const res = await fetch("http://localhost:3000/send-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  alert(data.message);
  if(data.success) document.getElementById("otpGroup").style.display = "block";
}

async function verifyOtp() {
  const email = document.getElementById("newEmail").value.trim();
  const code = document.getElementById("otpCode").value.trim();
  if(!code) return alert("Enter OTP");

  const res = await fetch("http://localhost:3000/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code })
  });
  const data = await res.json();
  alert(data.message);
  if(data.success) {
    otpToken = data.otpToken;
    document.getElementById("otpGroup").style.display = "none";
  }
}

async function signupUser(event){
  event.preventDefault();
  const name = document.getElementById("newName").value.trim();
  const email = document.getElementById("newEmail").value.trim();
  const pass = document.getElementById("newPassword").value.trim();

  if(!otpToken) return alert("Verify OTP first!");

  const res = await fetch("http://localhost:3000/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password: pass, otpToken })
  });
  const data = await res.json();
  alert(data.message);
  if(data.success) showLogin();
}

async function registerUser(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const pass = document.getElementById("password").value.trim();
  const otpToken = localStorage.getItem("otpToken");

  if (!name || !email || !pass || !otpToken) {
    return alert("Please fill all fields and verify OTP.");
  }

  const BASE_URL = window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://vvauth-backend.onrender.com"; 

  try {
    const res = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password: pass, otpToken })
    });

    const data = await res.json();
    alert(data.message);

    if (data.success) {
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userName", name);
      window.location.href = "index.html";
    }
  } catch (err) {
    console.error("❌ Registration request failed:", err);
    alert("Server error. Please try again later.");
  }
}
const res = await fetch(`${BASE_URL}/verify-otp`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, code: otp })
});

const data = await res.json();
alert(data.message);

if (data.success) {
  // 🔐 Store OTP token for registration
  localStorage.setItem("otpToken", data.otpToken);
}

import { Analytics } from "@vercel/analytics/next"


<script>
    // --- RAZORPAY IMPLEMENTATION (Web Checkout) ---
    function startRazorpayCheckout() {
        // Price is 1599 INR, Razorpay requires amount in smallest currency unit (paise).
        const amountInPaise = 159900; 
        const orderId = 'order_XXXXXXXXXXXX'; // This MUST come from your server.

        var options = {
            // ⚠️ Use your actual TEST KEY from the Razorpay dashboard here.
            "key": "rzp_test_XXXXXXXXXXXXXXXX", 
            "amount": amountInPaise, 
            "currency": "INR",
            "name": "LearnFlow Premium Subscription",
            "description": "Monthly Subscription Renewal",
            "image": "https://example.com/logo.png", 
            "order_id": orderId, 
            "handler": function (response){
                alert("Payment Successful! Payment ID: " + response.razorpay_payment_id);
            },
            "prefill": {
                "name": "David",
                "email": "david@example.com",
                "contact": "9999999999" 
            },
            "theme": {
                "color": "#4f46e5"
            }
        };
        
        var rzp1 = new Razorpay(options);
        
        if (options.key.includes("rzp_test")) {
            rzp1.open();
        } else {
             alert("ERROR: Razorpay key is missing or invalid. Please update the 'key' in the JavaScript options.");
        }
    }
    
    // --- WHATSAPP PAYMENT LINK (Mobile Checkout) ---
    function sendWhatsAppLink() {
        // In a real application, your backend would generate the Payment Link
        // and return the URL here.
        
        const paymentLinkUrl = "https://razorpay.com/l/placeholder-link"; // Placeholder for the Payment Link URL
        
        // Use a placeholder phone number for the user or fetch the actual user number.
        const userContact = "919999999999"; 

        // Craft the pre-filled WhatsApp message
        const message = encodeURIComponent(`Hi David, your LearnFlow payment link for ₹1599 is ready. Please click this secure link to pay: ${paymentLinkUrl}. Thank you!`);

        // Open the WhatsApp Web/App link
        const whatsappUrl = `https://wa.me/${userContact}?text=${message}`;

        window.open(whatsappUrl, '_blank');
        alert("Payment link shared! Please check your WhatsApp to complete the payment.");
    }
</script>

// server.js
import express from 'express';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import bodyParser from 'body-parser';
import crypto from 'crypto';
import cors from 'cors';
import fs from 'fs';

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize Razorpay instance with key_id and key_secret from .env
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// --- In production: replace this demo "DB" with your real DB (MySQL/Postgres/MongoDB) ---
const DB_FILE = './fake_db.json';
function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE));
  } catch (e) {
    return { users: {}, payments: {} };
  }
}
function writeDB(obj) {
  fs.writeFileSync(DB_FILE, JSON.stringify(obj, null, 2));
}

// create-order: called by frontend to create an order on Razorpay
app.post('/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, userId, plan } = req.body;
    if (!amount || !userId) return res.status(400).json({ error: 'Missing amount or userId' });

    const options = {
      amount: amount, // in paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      payment_capture: 1, // auto-capture; set 0 for manual capture
      notes: { userId, plan }
    };

    const order = await razorpay.orders.create(options);

    // Save order to fake db for tracking (in real DB you'd store it)
    const db = readDB();
    db.payments[order.id] = {
      orderId: order.id,
      userId,
      amount,
      currency,
      status: 'created',
      createdAt: new Date().toISOString(),
      plan
    };
    writeDB(db);

    // Return order id and key_id (key_id can be safely exposed client-side)
    res.json({
      orderId: order.id,
      key: process.env.RAZORPAY_KEY_ID,
      amount: order.amount
    });
  } catch (err) {
    console.error('create-order error:', err);
    res.status(500).json({ error: 'Unable to create order' });
  }
});

// verify-payment: called by frontend after successful checkout to verify signature
app.post('/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, userId, plan } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !userId) {
      return res.status(400).json({ success: false, message: 'Missing parameters' });
    }

    // HMAC_SHA256(order_id + "|" + payment_id, key_secret)
    const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    shasum.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = shasum.digest('hex');

    if (generatedSignature === razorpay_signature) {
      // Payment verified
      const db = readDB();
      // update payment record
      if (!db.payments) db.payments = {};
      db.payments[razorpay_order_id] = db.payments[razorpay_order_id] || {};
      db.payments[razorpay_order_id].paymentId = razorpay_payment_id;
      db.payments[razorpay_order_id].status = 'paid';
      db.payments[razorpay_order_id].verifiedAt = new Date().toISOString();

      // Mark user as premium (replace with real DB update)
      if (!db.users[userId]) db.users[userId] = { id: userId };
      db.users[userId].isPremium = true;
      db.users[userId].premiumSince = new Date().toISOString();
      db.users[userId].plan = plan || 'premium_monthly';

      writeDB(db);

      return res.json({ success: true, message: 'Payment verified and user upgraded' });
    } else {
      // signature mismatch
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (err) {
    console.error('verify-payment error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// optional: show fake DB data for debugging (do not enable in production)
app.get('/debug-db', (req, res) => {
  const db = readDB();
  res.json(db);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


function logout() {
    // Clear authentication token or session
    localStorage.clear();

    // Redirect to login page
    window.location.replace("login.html");
}

document.addEventListener('DOMContentLoaded', () => {
    // Apply saved language globally
    setLanguage(currentLang);

    // Settings tabs click
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const targetId = tab.getAttribute('data-target');
            document.querySelectorAll('.profile-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Show first tab by default
    const firstTab = document.querySelector('.settings-tab');
    if(firstTab) firstTab.click();

    // Dark mode toggle
    const darkModeToggle = document.getElementById('darkModeToggle');
    if(darkModeToggle) {
        const darkPref = localStorage.getItem('darkMode');
        document.body.classList.toggle('dark-mode', darkPref === 'enabled');
        darkModeToggle.checked = darkPref === 'enabled';
        darkModeToggle.addEventListener('change', e => {
            document.body.classList.toggle('dark-mode', e.target.checked);
            localStorage.setItem('darkMode', e.target.checked ? 'enabled' : 'disabled');
        });
    }

    // Logout click
    const logoutBtn = document.querySelectorAll('[onclick="logout()"]');
    logoutBtn.forEach(btn => btn.addEventListener('click', logout));
});

// Actual logout function
function logout() {
    // Clear session/local data
    localStorage.removeItem('authToken'); // example
    sessionStorage.clear();

    alert('Logged out successfully.'); // optional
    window.location.href = 'login.html'; // redirect to login page
}


function showSettingsTab(event) {
    const clickedTab = event.target.closest('.settings-tab');
    if (!clickedTab) return;

    // Remove active from all tabs
    document.querySelectorAll('.settings-tabs .settings-tab').forEach(tab => tab.classList.remove('active'));
    // Add active to clicked tab
    clickedTab.classList.add('active');

    const targetId = clickedTab.getAttribute('data-target');
    // Hide all sections
    document.querySelectorAll('#settings-content .profile-section').forEach(section => section.classList.remove('active'));
    // Show the target section
    const targetSection = document.getElementById(targetId);
    if (targetSection) targetSection.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
    // Show first tab by default
    const firstTab = document.querySelector('.settings-tabs .settings-tab');
    if (firstTab) firstTab.click();
});

function logout() {
    // Clear localStorage/sessionStorage if you store user info
    localStorage.removeItem('authToken');  // if you use a token
    sessionStorage.clear();

    // Optionally, reset language preference
    // localStorage.removeItem('appLanguage');

    // Redirect to login page
    window.location.href = 'login.html';
}


fetch("notes.json")
  .then(res => res.json())
  .then(data => {
    document.getElementById("note").innerText = data.chapter1;
  });

  // Simulate premium users
const premiumMembers = ["john@example.com", "jane@example.com", "bob@example.com"];

// Store notifications (in real app, this goes to server/database)
let notifications = JSON.parse(localStorage.getItem('premiumNotifications') || '[]');

function sendNotification() {
    const title = document.getElementById('notification-title').value;
    const message = document.getElementById('notification-message').value;

    if (!title || !message) {
        alert('Please enter both title and message.');
        return;
    }

    const notification = {
        title,
        message,
        date: new Date().toLocaleString(),
    };

    // Add to notifications array
    notifications.push(notification);
    localStorage.setItem('premiumNotifications', JSON.stringify(notifications));

    // Show alert for sender
    alert(`Notification sent to ${premiumMembers.length} premium members!`);

    // Clear inputs
    document.getElementById('notification-title').value = '';
    document.getElementById('notification-message').value = '';

    // Update notifications panel
    renderNotifications();
}

function renderNotifications() {
    const panel = document.querySelector('.notifications-panel');
    if (!panel) return;

    panel.innerHTML = '';
    notifications.slice().reverse().forEach(n => {
        const item = document.createElement('div');
        item.className = 'notification-item';
        item.innerHTML = `<strong>${n.title}</strong><br>${n.message}<br><small>${n.date}</small>`;
        panel.appendChild(item);
    });
}

// Initialize notifications panel on page load
document.addEventListener('DOMContentLoaded', renderNotifications);


const currentUserEmail = "admin@example.com"; // Change for actual user

function sendNotification() {
    const title = document.getElementById('notification-title').value.trim();
    const message = document.getElementById('notification-message').value.trim();
    if (!title || !message) return alert('Please enter both title and message.');

    let notifications = JSON.parse(localStorage.getItem('premiumNotifications') || '[]');

    notifications.push({
        title,
        message,
        date: new Date().toLocaleString(),
        seenBy: [currentUserEmail] // admin already saw
    });

    localStorage.setItem('premiumNotifications', JSON.stringify(notifications));
    document.getElementById('notification-title').value = '';
    document.getElementById('notification-message').value = '';
    renderNotifications();
    updateNotifCount();
}

function renderNotifications() {
    const notifications = JSON.parse(localStorage.getItem('premiumNotifications') || '[]');
    const ul = document.getElementById('notifications-ul');
    ul.innerHTML = '';

    notifications.forEach((n, i) => {
        const li = document.createElement('li');
        li.className = `notification-item ${!n.seenBy.includes(currentUserEmail) ? 'unread' : ''}`;
        li.innerHTML = `<h3>${n.title}</h3><p>${n.message}</p><small>${n.date}</small>`;
        ul.appendChild(li);
    });

    markNotificationsSeen();
}

function markNotificationsSeen() {
    let notifications = JSON.parse(localStorage.getItem('premiumNotifications') || '[]');
    notifications.forEach(n => {
        if (!n.seenBy.includes(currentUserEmail)) n.seenBy.push(currentUserEmail);
    });
    localStorage.setItem('premiumNotifications', JSON.stringify(notifications));
}

function updateNotifCount() {
    const notifications = JSON.parse(localStorage.getItem('premiumNotifications') || '[]');
    const unreadCount = notifications.filter(n => !n.seenBy.includes(currentUserEmail)).length;
    const span = document.querySelector('#sidebar-nav a[href="#"] .icon i.fas.fa-bell')?.parentElement.querySelector('span.count');
    if(span) span.textContent = unreadCount ? `(${unreadCount})` : '';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if(document.getElementById('notifications-ul')) renderNotifications();
});



document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("profileForm");
    const saveResetBtns = document.getElementById("saveResetBtns");
    const editSection = document.getElementById("editSection");
    const editBtn = editSection.querySelector("button");
    const passwordSection = document.getElementById("passwordSection");
    const fileUpload = document.getElementById("fileUpload");
    const profileImg = document.getElementById("profileImg");
    const fileName = document.getElementById("fileName");
    const defaultImg = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

    // Load profile data if exists
    const savedData = JSON.parse(localStorage.getItem("userProfile"));
    if (savedData) {
        document.getElementById("firstName").value = savedData.firstName || "";
        document.getElementById("lastName").value = savedData.lastName || "";
        document.getElementById("email").value = savedData.email || "";
        document.getElementById("mobile").value = savedData.mobile || "";
        document.getElementById("location").value = savedData.location || "";
        profileImg.src = savedData.profileImg || defaultImg;

        saveResetBtns.style.display = "none";
        editSection.style.display = "block";
        form.querySelectorAll("input").forEach(input => input.disabled = true);
        passwordSection.style.display = "none";
    }

    // Save form data
    form.addEventListener("submit", function(e) {
        e.preventDefault();
        const userData = {
            firstName: document.getElementById("firstName").value,
            lastName: document.getElementById("lastName").value,
            email: document.getElementById("email").value,
            mobile: document.getElementById("mobile").value,
            location: document.getElementById("location").value,
            profileImg: profileImg.src
        };
        localStorage.setItem("userProfile", JSON.stringify(userData));
        alert("Profile saved successfully!");

        saveResetBtns.style.display = "none";
        editSection.style.display = "block";
        form.querySelectorAll("input").forEach(input => input.disabled = true);
        passwordSection.style.display = "none";
    });

    // Edit button
    editBtn.addEventListener("click", function() {
        saveResetBtns.style.display = "block";
        editSection.style.display = "none";
        form.querySelectorAll("input").forEach(input => input.disabled = false);
        passwordSection.style.display = "block";
    });

    // File upload preview
    fileUpload.addEventListener("change", function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                profileImg.src = e.target.result;
            };
            reader.readAsDataURL(file);
            fileName.textContent = file.name;
        } else {
            profileImg.src = defaultImg;
            fileName.textContent = "No file chosen";
        }
    });

    // Reset form
    form.addEventListener("reset", function() {
        setTimeout(() => {
            profileImg.src = defaultImg;
            fileName.textContent = "No file chosen";
        }, 0);
    });
});


function showClasses() {
    sectionTitle.textContent = "Select Class";
    levelContent.innerHTML = "";
    backBtn.style.display = "inline-block"; // show the button
    backBtn.onclick = function() {
        window.location.href = "index.html"; // go to home page
    };

    // Now, add class buttons dynamically if needed...
}

backBtn.style.display = 'block'; // Makes it visible
backBtn.onclick = () => { window.location.href = 'index.html'; }; // Sets it to go to your main index page
backBtn.textContent = '← Go to Home';