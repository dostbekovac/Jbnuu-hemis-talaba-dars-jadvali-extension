const TOKEN = "Bu yerga token qoying";
const BASE_URL = "https://student.jbnuu.uz/rest/v1/education/schedule";

const loadBtn = document.getElementById("load");
const exportBtn = document.getElementById("export");
const tbody = document.querySelector("#table tbody");
const status = document.getElementById("status");

let cachedData = [];

loadBtn.onclick = async () => {
  const week = document.getElementById("week").value;
  const semester = document.getElementById("semester").value;

  status.textContent = "Yuklanmoqda...";
  tbody.innerHTML = "";
  cachedData = [];

  const url = `${BASE_URL}?week=${week}&semester=${semester}`;

  try {
    const resp = await fetch(url, {
      headers: {
        "accept": "application/json",
        "Authorization": "Bearer " + TOKEN
      }
    });

    const json = await resp.json();
    cachedData = json.data;

    status.textContent = `${cachedData.length} ta dars yuklandi`;

    cachedData.forEach(item => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${item.subject.name}</td>
        <td>${item.employee.name}</td>
        <td>${item.lessonPair.start_time} - ${item.lessonPair.end_time}</td>
        <td>${item.auditorium.name}</td>
      `;

      tbody.appendChild(tr);
    });

  } catch (e) {
    status.textContent = "Xatolik yuz berdi";
  }
};

/* =======================
   EXCEL EXPORT (ASOSIY QISM)
   ======================= */

exportBtn.onclick = () => {
  if (cachedData.length === 0) {
    alert("Avval jadvalni yuklang");
    return;
  }

  const excelData = cachedData.map(item => ({
    "Fan": item.subject.name,
    "Fan kodi": item.subject.code,
    "Fakultet": item.faculty.name,
    "Kafedra": item.department.name,
    "O‘quv yili": item.educationYear.name,
    "Semestr": item.semester.name,
    "Guruh": item.group.name,
    "Xona": item.auditorium.name,
    "Bino": item.auditorium.building.name,
    "Mashg‘ulot turi": item.trainingType.name,
    "Para": item.lessonPair.name,
    "Boshlanish": item.lessonPair.start_time,
    "Tugash": item.lessonPair.end_time,
    "O‘qituvchi": item.employee.name
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Dars jadvali");

  XLSX.writeFile(workbook, "hemis_schedule.xlsx");
};
