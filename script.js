
// Existing getResult function
async function getResult() {
  const htno = document.getElementById('htno').value;
  const resultDiv = document.getElementById('result');
  resultDiv.innerHTML = 'Loading...';

  const proxy = "https://api.allorigins.win/get?url=";

  try {
    const res = await fetch(`${proxy}https://results-restapi.up.railway.app/all-r18/${htno}`);
    if (!res.ok) throw new Error('Invalid HTNO or Result not found');

    const data = await res.json();

    // Parse the contents from the response
    const parsedData = JSON.parse(data.contents);

    console.log(parsedData);  // Log the parsed data to inspect its structure

    if (!parsedData || !parsedData.data || !parsedData.data.details) {
      throw new Error('No details found in the data');
    }

    // Extract details from the data
    const details = parsedData.data.details;
    let output = `
        <h2>${details.NAME} (${details.HTNO})</h2>
        <p><strong>Father's Name:</strong> ${details['FATHER NAME']}</p>
        <p><strong>College code:</strong> ${details['COLLEGE CODE']}</p>
      `;

    // Personal information table
    output += `
        <h3>Personal Information</h3>
        <table border="1">
          <tr>
            <th>Detail</th>
            <th>Value</th>
          </tr>
          <tr><td>Name</td><td>${details.NAME}</td></tr>
          <tr><td>HTNO</td><td>${details.HTNO}</td></tr>
          <tr><td>Father's Name</td><td>${details['FATHER NAME']}</td></tr>
          <tr><td>College code</td><td>${details['COLLEGE CODE']}</td></tr>
        </table>
      `;

    let totalSGPA = 0;
    let totalSemesters = 0;

    // Loop through each semester and display SGPA and subjects in tables
    parsedData.data.results.forEach((semester, index) => {
      output += `<h3>Semester ${index + 1} (SGPA: ${semester.SGPA || 'N/A'})</h3>`;

      // Create a table for each semester
      output += `
          <table border="1">
            <tr>
              <th>Subject Name</th>
              <th>Subject Code</th>
              <th>Internal Marks</th>
              <th>External Marks</th>
              <th>Total Marks</th>
            </tr>
        `;

      // Get all subject data for the current semester
      Object.values(semester).forEach((subjects) => {
        if (typeof subjects === 'object') {
          Object.values(subjects).forEach((subject) => {
            output += `
                <tr>
                  <td>${subject.subject_name}</td>
                  <td>${subject.subject_code}</td>
                  <td>${subject.internal_marks}</td>
                  <td>${subject.external_marks}</td>
                  <td>${subject.total_marks}</td>
                </tr>
              `;
          });
        }
      });

      output += `</table>`;

      // Accumulate SGPA for CGPA calculation
      if (semester.SGPA) {
        totalSGPA += parseFloat(semester.SGPA);
        totalSemesters++;
      }
    });

    // Calculate CGPA (average of SGPA)
    let cgpa = totalSemesters > 0 ? (totalSGPA / totalSemesters).toFixed(2) : 'N/A';

    // Final CGPA table
    output += `
        <h3>CGPA Calculation</h3>
        <table border="1">
          <tr>
            <th>Semester</th>
            <th>SGPA</th>
          </tr>
      `;

    parsedData.data.results.forEach((semester, index) => {
      output += `
          <tr>
            <td>Semester ${index + 1}</td>
            <td>${semester.SGPA || 'N/A'}</td>
          </tr>
        `;
    });

    // Final CGPA row
    output += `
        <tr>
          <td><strong>Average CGPA</strong></td>
          <td><strong>${cgpa}</strong></td>
        </tr>
      </table>`;

    resultDiv.innerHTML = output;

  } catch (err) {
    resultDiv.innerHTML = `<p style="color:red;">Error: ${err.message}</p>`;
  }
}
