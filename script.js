/* ========================================================
   1. INISIALISASI AOS ANIMATION (PERBAIKAN: HANYA MENYALA 1 KALI)
========================================================= */
AOS.init({
    duration: 1200,          
    once: false,              
    offset: 100,             
    easing: 'ease-out-cubic' 
});

/* ========================================================
   2. ENGINE EKSTRAK NAMA TAMU DARI URL (OTOMATIS)
   Contoh URL: index.html?to=Nama%20Tamu
========================================================= */
const guestName = document.getElementById("guest-name");

function getGuestName() {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("to");

    if (name && guestName) {
        guestName.innerHTML = decodeURIComponent(name);
    }
}
getGuestName();

/* ========================================================
   3. ENGINE BUKA UNDANGAN & PEMUTAR MUSIK INSTAN (PERBAIKAN SLIDE 2)
========================================================= */
const openBtn = document.getElementById("openBtn");
const cover = document.getElementById("cover");
const mainContent = document.getElementById("main-content");
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");
const musicIcon = document.getElementById("musicIcon");
const video = document.getElementById("openingVideo");

if (music) {
    music.pause();
    music.currentTime = 0;
}

if (openBtn) {
    openBtn.addEventListener("click", (e) => {
        e.preventDefault();

        if (cover) {
            cover.style.opacity = "0";
            cover.style.transition = "transform 1.2s cubic-bezier(0.25, 1, 0.5, 1), opacity 1s ease-in-out";
            cover.style.transform = "scale(1.08)";
        }

        setTimeout(() => {
            if (cover) cover.style.display = "none";
            
            if (mainContent) {
                mainContent.style.display = "block";
                setTimeout(() => {
                    mainContent.classList.add("fade-in-active");
                    
                    document.body.classList.add('nyalakan-slide2');
                    
                    AOS.refresh(); 
                }, 50);
            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }, 1000);

        if (video) {
            video.currentTime = 0;
            video.play().catch(err => console.log("Video autoplay tertahan browser."));
        }

        if (music) {
            music.play().then(() => {
                if (musicBtn) musicBtn.style.display = "flex"; // Munculkan tombol lingkaran melayang
            }).catch(err => {
                console.log("Sistem browser menolak autoplay. Mengaktifkan backup ketukan darurat...");
                
                // Backup darurat jika browser bawaan handphone menahan lagu
                const putarMusikCadangan = () => {
                    music.play();
                    if (musicBtn) musicBtn.style.display = "flex";
                    document.removeEventListener('click', putarMusikCadangan);
                };
                document.addEventListener('click', putarMusikCadangan);
            });
        }
    });
}

if (musicBtn) {
    musicBtn.addEventListener('click', () => {
        if (!music || !musicIcon) return;
        
        if (music.paused) {
            music.play();
            musicIcon.className = "fas fa-compact-disc fa-spin";
        } else {
            music.pause();
            musicIcon.className = "fas fa-compact-disc";
        }
    });
}

/* ========================================================
   4. ENGINE COUNTDOWN TIMER INTEGRATION
========================================================= */
const targetDate = new Date("June 6, 2026 09:30:00").getTime();

function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const dayEl = document.getElementById("days");
    const hourEl = document.getElementById("hours");
    const minuteEl = document.getElementById("minutes");
    const secondEl = document.getElementById("seconds");

    if (dayEl && hourEl && minuteEl && secondEl) {
        dayEl.innerHTML = String(days).padStart(2, '0');
        hourEl.innerHTML = String(hours).padStart(2, '0');
        minuteEl.innerHTML = String(minutes).padStart(2, '0');
        secondEl.innerHTML = String(seconds).padStart(2, '0');
    }

    if (distance < 0) {
        clearInterval(countdownInterval);
        if (dayEl && hourEl && minuteEl && secondEl) {
            dayEl.innerHTML = "00";
            hourEl.innerHTML = "00";
            minuteEl.innerHTML = "00";
            secondEl.innerHTML = "00";
        }
    }
}
updateCountdown();
const countdownInterval = setInterval(updateCountdown, 1000);

/* ========================================================
   5. PARALLAX EFFECT HERO IMAGE
========================================================= */
window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    document.querySelectorAll(".hero-image img").forEach(img => {
        img.style.transform = `scale(1.05) translateY(${scrollY * 0.02}px)`;
    });
});

/* ========================================================
   6. FLOATING AMBIENT ANIMATION ENGINE (CHILD IMAGE)
========================================================= */
const floatingElements = document.querySelectorAll(".child-card img");
floatingElements.forEach(el => {
    let direction = 1;
    setInterval(() => {
        const current = parseFloat(el.getAttribute("data-y")) || 0;
        let next = current + (direction * 2);

        if (next > 8) direction = -1;
        if (next < -8) direction = 1;

        el.style.transform = `translateY(${next}px)`;
        el.setAttribute("data-y", next);
    }, 120);
});

/* ========================================================
   7. SMART VISIBILITY CONTROL AUDIO
========================================================= */
document.addEventListener("visibilitychange", () => {
    if (music) {
        if (document.hidden) {
            music.pause();
        } else {
            if (cover && cover.style.display === "none") {
                music.play().catch(() => {});
            }
        }
    }
});

/* ========================================================
   8. AUTOMATED RSVP SYSTEM & LOCALSTORAGE DISPLAY
========================================================= */
document.addEventListener("DOMContentLoaded", function () {
    const rsvpForm = document.getElementById("rsvp-form");
    const containerUcapan = document.getElementById("wishes-container");
    
    const totalCommentsEl = document.getElementById("total-comments");
    const countHadirEl = document.getElementById("count-hadir");
    const countTidakHadirEl = document.getElementById("count-tidak-hadir");

    // Mengambil basis data dari local storage browser
    let databaseUcapan = JSON.parse(localStorage.getItem("undangan_wishes")) || [];

    function jalankanRenderUlang() {
        let totalHadir = 0;
        let totalTidakHadir = 0;

        if (containerUcapan) {
            containerUcapan.innerHTML = ""; 
        }

        databaseUcapan.forEach(data => {
            if (data.kehadiran === "Hadir") totalHadir++;
            if (data.kehadiran === "Tidak Hadir") totalTidakHadir++;

            // Membuat Inisial Nama (contoh: Ahmad Al-Barack -> AA)
            const inisial = data.nama.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
            const kelasBadge = data.kehadiran === "Hadir" ? "status-hadir" : "status-absen";
            const badgeIcon = data.kehadiran === "Hadir" ? "fa-circle-check" : "fa-circle-xmark";

            const kartuKomentar = `
                <div class="wish-card-item animate-item">
                    <div class="wish-card-header">
                        <div class="wish-avatar">${inisial}</div>
                        <div class="wish-meta">
                            <h4>${data.nama}</h4>
                            <span class="badge ${kelasBadge}"><i class="fas ${badgeIcon}"></i> ${data.kehadiran}</span>
                        </div>
                    </div>
                    <p class="wish-text">${data.ucapan}</p>
                </div>
            `;
            
            if (containerUcapan) {
                containerUcapan.innerHTML += kartuKomentar;
            }
        });

        if (totalCommentsEl) totalCommentsEl.textContent = databaseUcapan.length;
        if (countHadirEl) countHadirEl.textContent = totalHadir;
        if (countTidakHadirEl) countTidakHadirEl.textContent = totalTidakHadir;
    }

    if (rsvpForm) {
        rsvpForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const namaUser = document.getElementById("input-nama").value.trim();
            const ucapanUser = document.getElementById("input-ucapan").value.trim();
            const kehadiranUser = document.getElementById("input-kehadiran").value;

            if (!namaUser || !ucapanUser || !kehadiranUser) return;

            const dataBaru = {
                nama: namaUser,
                ucapan: ucapanUser,
                kehadiran: kehadiranUser
            };

            databaseUcapan.unshift(dataBaru);
            localStorage.setItem("undangan_wishes", JSON.stringify(databaseUcapan));
            
            rsvpForm.reset();
            jalankanRenderUlang(); // Tampilkan langsung secara instan tanpa reload halaman
        });
    }

    jalankanRenderUlang();

    // Fungsi untuk mengambil parameter nama tamu dari URL (?to=Nama+Tamu)
function getGuestName() {
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to');
    
    // Cari elemen HTML dengan ID 'guest-name'
    const guestElement = document.getElementById('guest-name');
    
    if (guestElement) {
        if (guestName) {
            // Mengubah tanda plus (+) atau %20 menjadi spasi biasa
            guestElement.innerText = decodeURIComponent(guestName.replace(/\+/g, ' '));
        } else {
            // Nama default jika link dibuka tanpa parameter ?to=
            guestElement.innerText = "Tamu Undangan";
        }
    }
}

// Jalankan fungsi saat halaman selesai dimuat
document.addEventListener('DOMContentLoaded', getGuestName);
});