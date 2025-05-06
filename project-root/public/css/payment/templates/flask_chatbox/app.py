from flask import Flask, request, jsonify, render_template
import pandas as pd

app = Flask(_name_)

# Load the CSV files with error handling
try:
    freelancers_df = pd.read_csv(r"C:\Users\hp\Downloads\freelancers.csv")
    job_postings_df = pd.read_csv(r"C:\Users\hp\Downloads\freelancer_job_postings.csv", on_bad_lines='skip')
except FileNotFoundError as e:
    print(f"Error loading CSV files: {e}")
    exit(1)

# Function to search for freelancers based on skills
def find_freelancers(skill):
    matches = freelancers_df[freelancers_df['skills'].str.contains(skill, case=False, na=False)]
    return matches[['name', 'email', 'skills']].to_dict(orient='records')

# Function to search for job postings based on skills
def find_job_postings(skill):
    matches = job_postings_df[job_postings_df['required_skills'].str.contains(skill, case=False, na=False)]
    return matches[['company_name', 'position', 'required_skills']].to_dict(orient='records')

# Route to serve the HTML file
@app.route("/")
def home():
    return render_template("index.html")

# Route to handle AJAX requests for the chatbot
@app.route("/get_response", methods=["POST"])
def get_response():
    user_input = request.json.get("message", "").lower().strip()

    if "find freelancers with skill" in user_input:
        skill = user_input.split("skill")[-1].strip()
        results = find_freelancers(skill)
        if results:
            response = f"Freelancers with skill {skill}:\n" + "\n".join(
                [f"{r['name']} - {r['email']}, Skills: {r['skills']}" for r in results]
            )
        else:
            response = f"No freelancers found with skill {skill}."
    elif "find jobs requiring skill" in user_input:
        skill = user_input.split("skill")[-1].strip()
        results = find_job_postings(skill)
        if results:
            response = f"Jobs requiring skill {skill}:\n" + "\n".join(
                [f"{r['company_name']} - {r['position']}, Required Skills: {r['required_skills']}" for r in results]
            )
        else:
            response = f"No jobs found requiring skill {skill}."
    else:
        response = "I can help you find freelancers or jobs by specific skills. Just ask something like 'find freelancers with skill Python'."

    return jsonify({"response": response})

if __name__ == "main":
    app.run(debug=True)