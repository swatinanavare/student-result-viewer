let xmlData;

window.onload = function () {
    fetch("students.xml")
        .then(res => res.text())
        .then(data => {
            let parser = new DOMParser();
            xmlData = parser.parseFromString(data, "text/xml");
        });
};

// Grade calculation
function getGrade(mark) {
    if (mark >= 85) return 'A+';
    if (mark >= 75) return 'A';
    if (mark >= 65) return 'B+';
    if (mark >= 50) return 'B';
    if (mark >= 40) return 'C';
    return 'F';
}

let currentStudentHTML = ""; // store current student report for PDF

function searchStudent() {
    let rollInput = document.getElementById("search").value.trim();
    let popup = document.getElementById("popup");
    let downloadBtn = document.getElementById("downloadBtn");

    popup.style.display = "none";
    downloadBtn.style.display = "none";
    currentStudentHTML = "";

    // Empty input
    if (rollInput === "") {
        alert("Please enter a Roll Number");
        return;
    }

    // Numeric check
    if (isNaN(rollInput)) {
        alert("Please enter a valid number");
        return;
    }

    let students = xmlData.getElementsByTagName("student");
    let found = false;

    for (let s of students) {
        let roll = s.getElementsByTagName("roll")[0].textContent.trim();

        if (roll === rollInput) {
            found = true;

            // Student details
            let name = s.getElementsByTagName("name")[0].textContent;
            let mother = s.getElementsByTagName("mother")[0].textContent;
            let studentClass = s.getElementsByTagName("class")[0].textContent;

            // Subjects
            let subjects = [
                {name: 'Python', code: 'CS101', mark: Number(s.getElementsByTagName("python")[0].textContent)},
                {name: 'Java', code: 'CS102', mark: Number(s.getElementsByTagName("java")[0].textContent)},
                {name: 'JavaScript', code: 'CS103', mark: Number(s.getElementsByTagName("javascript")[0].textContent)},
                {name: 'HTML', code: 'CS104', mark: Number(s.getElementsByTagName("html")[0].textContent)},
                {name: 'CSS', code: 'CS105', mark: Number(s.getElementsByTagName("css")[0].textContent)}
            ];

            let total = subjects.reduce((sum, s) => sum + s.mark, 0);
            let percentage = (total / 500) * 100;
            let result = percentage >= 40 ? "PASS" : "FAIL";

            // Build student info
            let infoHTML = `
                <div class="student-info">
                    <strong>Name:</strong> ${name}<br>
                    <strong>Roll Number:</strong> ${roll}<br>
                    <strong>Mother's Name:</strong> ${mother}<br>
                    <strong>Class:</strong> ${studentClass}
                </div>
            `;

            // Build table
            let tableHTML = `<table class="report-table">
                <tr>
                    <th>Subject Name</th>
                    <th>Code</th>
                    <th>Marks</th>
                    <th>Grade</th>
                </tr>`;

            subjects.forEach(sub => {
                tableHTML += `<tr>
                    <td>${sub.name}</td>
                    <td>${sub.code}</td>
                    <td>${sub.mark}</td>
                    <td>${getGrade(sub.mark)}</td>
                </tr>`;
            });

            tableHTML += `</table>`;

            // Total and percentage
            tableHTML += `<p>Total Marks: ${total} / 500<br>Percentage: ${percentage.toFixed(2)}%</p>`;

            // Pass/Fail box
            tableHTML += `<div class="pass-box ${result === "PASS" ? "pass" : "fail"}">${result}</div>`;

            currentStudentHTML = infoHTML + tableHTML; // save for PDF

            popup.innerHTML = currentStudentHTML;
            popup.style.display = "block";

            downloadBtn.style.display = "inline-block"; // show download button
            return;
        }
    }

    if (!found) {
        alert("Roll Number does not exist");
    }
}

// Download PDF using html2canvas
function downloadPDF() {
    let popup = document.getElementById("popup");

    html2canvas(popup).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth() - 20; // 10mm margin
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth, pdfHeight);
        pdf.save("Student_Report.pdf");
    });
}
