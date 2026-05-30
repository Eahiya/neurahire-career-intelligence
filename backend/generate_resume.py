# ===============================================
# generate_resume.py
# Creates a UTF-8 safe sample_resume.pdf for testing
# ===============================================

from fpdf import FPDF
import os

class PDF(FPDF):
    def header(self):
        self.set_font("Arial", "B", 16)
        self.cell(0, 10, "Sample Resume", align="C", ln=True)
        self.ln(5)

# === Create a sample resume PDF ===
pdf = PDF()
pdf.add_page()
pdf.set_font("Arial", size=12)

pdf.cell(200, 10, txt="John Doe", ln=True, align="C")
pdf.cell(200, 10, txt="Email: johndoe@example.com | Phone: +1-234-567-890", ln=True, align="C")

pdf.ln(10)
pdf.set_font("Arial", "B", 14)
pdf.cell(200, 10, txt="Professional Summary", ln=True)
pdf.set_font("Arial", size=12)
pdf.multi_cell(0, 10, txt=(
    "Detail-oriented Data Analyst with 3+ years of experience in data cleaning, visualization, "
    "and reporting using Python, SQL, Power BI, and Tableau. Skilled in identifying trends and "
    "communicating insights that drive business improvement."
))

pdf.ln(5)
pdf.set_font("Arial", "B", 14)
pdf.cell(200, 10, txt="Technical Skills", ln=True)
pdf.set_font("Arial", size=12)
pdf.multi_cell(0, 10, txt=(
    "- Python, Pandas, NumPy, Scikit-learn\n"
    "- SQL, MySQL, PostgreSQL\n"
    "- Tableau, Power BI\n"
    "- Excel, Data Cleaning, Statistical Analysis"
))

pdf.ln(5)
pdf.set_font("Arial", "B", 14)
pdf.cell(200, 10, txt="Work Experience", ln=True)
pdf.set_font("Arial", size=12)
pdf.multi_cell(0, 10, txt=(
    "Data Analyst - ABC Corp (2021 to Present)\n"
    "- Built automated dashboards using Power BI.\n"
    "- Analyzed datasets with SQL and Python.\n"
    "- Presented KPIs to improve decision-making by 20%."
))

pdf.ln(5)
pdf.set_font("Arial", "B", 14)
pdf.cell(200, 10, txt="Education", ln=True)
pdf.set_font("Arial", size=12)
pdf.cell(200, 10, txt="B.Tech in Computer Science, XYZ University (2020)", ln=True)

# Save file
output_path = os.path.join(os.getcwd(), "sample_resume.pdf")
pdf.output(output_path)
print(f"✅ Sample resume PDF generated successfully at:\n{output_path}")
