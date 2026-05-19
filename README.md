# TaskFlow — MERN Stack Task Management System

A simple, beginner-friendly full-stack task management application built with the **MERN stack** (MongoDB, Express, React, Node.js).  
Built for a **Cloud Computing practical assignment** demonstrating how to deploy a MERN application across **two separate AWS EC2 instances**.

## Technologies Used

### Backend (runs on EC2 #1)
| Package | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Web framework / REST API |
| Mongoose | MongoDB object modeling |
| MongoDB | NoSQL database |
| CORS | Allows frontend EC2 to call backend EC2 |
| dotenv | Load environment variables from .env |

### Frontend (runs on EC2 #2)
| Package | Purpose |
|---|---|
| React 18 | UI library |
| Vite | Build tool |
| React Router DOM | Client-side routing |
| Axios | HTTP requests to backend API |

## Project Structure

```txt
taskmanager/
 ├── backend/
 │    ├── server.js          ← All backend code (single file)
 │    ├── package.json
 │    └── .env.example
 │
 ├── frontend/
 │    ├── src/
 │    │    ├── pages/
 │    │    │    ├── Home.jsx          ← Task dashboard with filters
 │    │    │    ├── CreateTask.jsx    ← Add new task form
 │    │    │    └── EditTask.jsx      ← Edit existing task form
 │    │    ├── components/
 │    │    │    └── Navbar.jsx
 │    │    ├── App.jsx
 │    │    ├── main.jsx
 │    │    └── index.css
 │    ├── index.html
 │    ├── vite.config.js
 │    ├── package.json
 │    └── .env.example
 │
 └── README.md
```

## Why two instances?

### How they communicate:
The React frontend (on EC2 #2) makes HTTP API calls to the Express backend (on EC2 #1) using EC2 #1's public IP address. MongoDB lives on EC2 #1 alongside the backend.

This demonstrates real-world cloud architecture where the frontend and backend run on separate servers — a common pattern in production deployments.

---

# 💻 Local Setup

Follow these steps to run the app on your **local machine** before deploying to AWS.

## Prerequisites
- [Node.js 20+](https://nodejs.org/)
- [MongoDB Community](https://www.mongodb.com/try/download/community) installed locally **OR** a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free account

## Step 1 — Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/taskmanager.git
cd taskmanager
```

## Step 2 — Run the Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env → set MONGO_URI=mongodb://localhost:27017/taskdb
node server.js
```

Expected output:

```txt
✅ Connected to MongoDB
🌱 Sample tasks seeded successfully
🚀 Server running at http://localhost:5000
```

## Step 3 — Run the Frontend

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env → VITE_API_URL=http://localhost:5000
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Test with curl

```bash
# Get all tasks
curl http://<BACKEND_IP>:5000/tasks

# Create a task
curl -X POST http://<BACKEND_IP>:5000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"My Task","description":"Details here","status":"Pending","priority":"High","dueDate":"2025-08-01"}'

# Update a task
curl -X PUT http://<BACKEND_IP>:5000/tasks/<task_id> \
  -H "Content-Type: application/json" \
  -d '{"status":"Completed"}'

# Delete a task
curl -X DELETE http://<BACKEND_IP>:5000/tasks/<task_id>
```

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Get all tasks |
| GET | `/tasks/:id` | Get a single task |
| POST | `/tasks` | Create a new task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

### POST / PUT `/tasks` — Request Body

```json
{
  "title":       "Build REST API",
  "description": "Create CRUD endpoints using Express",
  "status":      "In Progress",
  "priority":    "High",
  "dueDate":     "2025-08-01"
}
```

---

## MongoDB Schema

### Task Schema
```js
{
  title:       String,    // required
  description: String,
  status:      String,    // "Pending" | "In Progress" | "Completed"
  priority:    String,    // "Low" | "Medium" | "High"
  dueDate:     String,
  createdAt:   Date       // auto-generated
}
```

---

## Seeded Tasks

These 6 sample tasks are automatically added to the database on first run:

1. Set up AWS EC2 instances
2. Design MongoDB schema
3. Build REST API with Express
4. Develop React frontend
5. Write project documentation
6. Deploy app to EC2

> Tasks are only seeded once. Restarting the server will not create duplicates.

---

# TaskFlow MERN Deployment Guide on AWS EC2

## Project Architecture

| Server | Purpose | Tech |
|---|---|---|
| EC2 Instance #1 | Backend + Database | Node.js + Express + MongoDB |
| EC2 Instance #2 | Frontend | React + Vite |

---

# PART 1 — Create EC2 Instances

Go to:

https://console.aws.amazon.com/ec2/

---

# Create Backend Instance

Click:

Launch Instance

Fill the details:

| Setting | Value |
|---|---|
| Name | taskflow-backend |
| AMI | Ubuntu Server 22.04 LTS |
| Instance Type | t3.micro (or t2.micro) |
| Key Pair | Create new → taskflow-key |
| Security Group | Create new → backend-sg |
| Storage | 8 GB |

Download the `.pem` key file.

Click:

Launch Instance

---

# Create Frontend Instance

Again click:

Launch Instance

Fill:

| Setting | Value |
|---|---|
| Name | taskflow-frontend |
| AMI | Ubuntu Server 22.04 LTS |
| Instance Type | t3.micro |
| Key Pair | Use existing `taskflow-key` |
| Security Group | Create new → frontend-sg |
| Storage | 8 GB |

Click:

Launch Instance

---

# PART 2 — Configure Security Groups

Go to:

EC2 → Security Groups

---

# Backend Security Group

Open:

`backend-sg`

Add inbound rules:

| Type | Port | Source |
|---|---|---|
| SSH | 22 | My IP |
| Custom TCP | 5000 | 0.0.0.0/0 |

Save rules.

---

# Frontend Security Group

Open:

`frontend-sg`

Add inbound rules:

| Type | Port | Source |
|---|---|---|
| SSH | 22 | My IP |
| Custom TCP | 3000 | 0.0.0.0/0 |

Save rules.

---

# PART 3 — Copy Public IPs

Go to:

EC2 → Instances

Copy:

- Backend Public IPv4
- Frontend Public IPv4

Example:

```txt
Backend IP:  13.xx.xx.xx
Frontend IP: 43.xx.xx.xx
```

Keep these safely. You will need them in later steps.

---

# PART 4 — Connect to Backend EC2

## Windows PowerShell

```powershell
ssh -i "C:\Users\YOURNAME\Downloads\taskflow-key.pem" ubuntu@BACKEND_IP
```

---

## Mac / Linux

```bash
chmod 400 taskflow-key.pem

ssh -i "taskflow-key.pem" ubuntu@BACKEND_IP
```

Type:

```bash
yes
```

---

# PART 5 — Update Ubuntu

```bash
sudo apt update && sudo apt upgrade -y
```

---

# PART 6 — Install Node.js

```bash
sudo apt install -y curl

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

sudo apt install -y nodejs
```

Verify:

```bash
node -v
npm -v
```

---

# PART 7 — Install MongoDB

Run commands one-by-one:

```bash
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
```

```bash
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
```

```bash
sudo apt update
```

```bash
sudo apt install -y mongodb-org
```

```bash
sudo systemctl start mongod
```

```bash
sudo systemctl enable mongod
```

Check status:

```bash
sudo systemctl status mongod
```

You should see:

```txt
active (running)
```

Press:

```txt
Q
```

---

# PART 8 — Clone Project on Backend EC2

Inside backend EC2 terminal:

```bash
cd ~
```

```bash
git clone https://github.com/YOUR_USERNAME/taskmanager.git
```

```bash
cd taskmanager/backend
```

---

# PART 9 — Configure Backend

Install dependencies:

```bash
npm install
```

Create environment file:

```bash
cp .env.example .env
```

Open:

```bash
nano .env
```

Paste:

```env
MONGO_URI=mongodb://localhost:27017/taskdb
PORT=5000
```

Save:

```txt
Ctrl + X
Y
Enter
```

---

# PART 10 — Test Backend

Run:

```bash
node server.js
```

You should see:

```txt
✅ Connected to MongoDB
🌱 Sample tasks seeded successfully
🚀 Server running on port 5000
```

Stop server:

```txt
Ctrl + C
```

---

# PART 11 — Run Backend with PM2

Install PM2:

```bash
sudo npm install -g pm2
```

Start backend:

```bash
pm2 start server.js --name task-backend
```

Enable auto-start on reboot:

```bash
pm2 startup
```

It prints a command. Copy and run that command.

Then save PM2 state:

```bash
pm2 save
```

Check status:

```bash
pm2 status
```

You should see:

```txt
online
```

---

# PART 12 — Test Backend API

On your local computer:

```bash
curl http://BACKEND_IP:5000/tasks
```

You should receive a JSON array of 6 seeded tasks.

Backend deployment complete.

---

# PART 13 — Connect to Frontend EC2

Open a **NEW terminal window**.

SSH into the frontend server:

```bash
ssh -i "taskflow-key.pem" ubuntu@FRONTEND_IP
```

---

# PART 14 — Install Node.js on Frontend

```bash
sudo apt update && sudo apt upgrade -y
```

```bash
sudo apt install -y curl
```

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
```

```bash
sudo apt install -y nodejs
```

---

# PART 15 — Clone Frontend Project

```bash
cd ~
```

```bash
git clone https://github.com/YOUR_USERNAME/taskmanager.git
```

```bash
cd taskmanager/frontend
```

---

# PART 16 — Configure Frontend

Install dependencies:

```bash
npm install
```

Create environment file:

```bash
cp .env.example .env
```

Open:

```bash
nano .env
```

Paste:

```env
VITE_API_URL=http://BACKEND_IP:5000
```

Example:

```env
VITE_API_URL=http://13.233.100.10:5000
```

Save:

```txt
Ctrl + X
Y
Enter
```

---

# PART 17 — Build Frontend

```bash
npm run build
```

---

# PART 18 — Run Frontend with PM2

Install PM2 and Serve:

```bash
sudo npm install -g pm2
```

```bash
sudo npm install -g serve
```

Start frontend:

```bash
pm2 start "serve -s dist -l 3000" --name task-frontend
```

Enable startup on reboot:

```bash
pm2 startup
```

Run the generated command.

Then:

```bash
pm2 save
```

Check status:

```bash
pm2 status
```

You should see:

```txt
online
```

---

# PART 19 — Open Website

Open your browser:

```txt
http://FRONTEND_IP:3000
```

Your TaskFlow app should load with 6 sample tasks ready to manage.

---

# Useful PM2 Commands

## View Running Apps

```bash
pm2 status
```

## View Logs

```bash
pm2 logs
```

## Restart Backend

```bash
pm2 restart task-backend
```

## Restart Frontend

```bash
pm2 restart task-frontend
```

## Stop an App

```bash
pm2 stop task-backend
```

---

# Common Errors & Fixes

## "Could not load tasks. Is the backend running?"

The React frontend cannot reach the backend API.

**Check in order:**

1. Confirm backend is online on EC2 #1:
   ```bash
   pm2 status
   ```

2. Confirm port 5000 is open in `backend-sg` → AWS Console → Security Groups → Inbound rules

3. Confirm `VITE_API_URL` in `frontend/.env` has the correct backend IP

4. Confirm you **rebuilt** the frontend after changing `.env`:
   ```bash
   npm run build && pm2 restart task-frontend
   ```

5. Test the API directly from your local machine:
   ```bash
   curl http://<BACKEND_IP>:5000/tasks
   ```

If this fails, the issue is the security group or the backend not running.

---

## MongoDB connection error on startup

```bash
# Check MongoDB status
sudo systemctl status mongod

# Start it if stopped
sudo systemctl start mongod

# View error logs
sudo journalctl -u mongod --no-pager | tail -30
```

---

## Frontend shows a blank white page

The build is missing or `VITE_API_URL` was empty when building.

```bash
# On EC2 #2
cat ~/taskmanager/frontend/.env    # Verify the URL is set correctly
cd ~/taskmanager/frontend
npm run build                       # Rebuild with the correct env
pm2 restart task-frontend
```

---

## "Permission denied (publickey)" when SSH-ing

Your `.pem` key file has wrong permissions.

```bash
# On Mac/Linux
chmod 400 taskflow-key.pem

# Then try SSH again
ssh -i "taskflow-key.pem" ubuntu@<IP>
```

On **Windows**, right-click the `.pem` file → Properties → Security tab → Advanced → Disable inheritance → Remove all permissions → Add only your Windows user with Read permission.

---

## "Connection refused" on port 5000 or 3000

1. Go to AWS Console → EC2 → Security Groups
2. Click `backend-sg` (for port 5000) or `frontend-sg` (for port 3000)
3. Click **Inbound rules** → **Edit inbound rules**
4. Confirm the port is listed with source `0.0.0.0/0`
5. Click **Save rules** and wait 30 seconds before retrying

---

## PM2 process shows "errored" status

```bash
# Read the detailed error
pm2 logs task-backend --lines 50

# Fix the error, then restart
pm2 delete task-backend
cd ~/taskmanager/backend
pm2 start server.js --name "task-backend"
pm2 save
```

---

## EC2 public IP changed after stopping the instance

AWS assigns a new public IP every time you stop and start (not reboot) an instance.

**Quick fix:**

```bash
# On EC2 #2 — update the backend IP and rebuild
nano ~/taskmanager/frontend/.env   # Change VITE_API_URL to new backend IP
cd ~/taskmanager/frontend
npm run build
pm2 restart task-frontend
```

**Permanent fix:** Use an **Elastic IP** in AWS (free while attached to a running instance):

1. AWS Console → EC2 → Elastic IPs → Allocate Elastic IP
2. Actions → Associate Elastic IP address → Select your backend instance
3. EC2 #1 now has a permanent IP that never changes

---

## Useful PM2 Commands (on either EC2)

```bash
pm2 status                         # See all processes and their status
pm2 logs task-backend              # View backend logs (live)
pm2 logs task-frontend             # View frontend logs (live)
pm2 restart task-backend           # Restart backend
pm2 restart task-frontend          # Restart frontend
pm2 stop task-backend              # Stop backend
pm2 delete task-backend            # Remove from PM2 entirely
pm2 save                           # Save current state (survives reboot)
```

### MongoDB Commands (on EC2 #1)

```bash
sudo systemctl status mongod       # Check if MongoDB is running
sudo systemctl start mongod        # Start MongoDB
sudo systemctl stop mongod         # Stop MongoDB
sudo systemctl restart mongod      # Restart MongoDB
```

### If Backend IP Changes

```bash
# On EC2 #2 only
nano ~/taskmanager/frontend/.env   # Update VITE_API_URL with new IP
cd ~/taskmanager/frontend
npm run build                       # Rebuild (required!)
pm2 restart task-frontend
```

---

# AWS Security Group Summary

## backend-sg (attached to EC2 #1)

| Port | Protocol | Source | Purpose |
|---|---|---|---|
| 22 | TCP | My IP | SSH access |
| 5000 | TCP | 0.0.0.0/0 | Express API — reachable by frontend and curl |

## frontend-sg (attached to EC2 #2)

| Port | Protocol | Source | Purpose |
|---|---|---|---|
| 22 | TCP | My IP | SSH access |
| 3000 | TCP | 0.0.0.0/0 | React frontend — open to all users |

> MongoDB port 27017 is **not opened** in any security group. It only listens on `localhost` inside EC2 #1, which is the correct and more secure configuration.

---

## Environment Variables

### backend/.env

| Variable | Description | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/taskdb` |
| `PORT` | Express server port | `5000` |

### frontend/.env

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend EC2 public IP + port | `http://13.233.100.10:5000` |

---

👨‍💻 Made for Cloud Computing Practical Assignment



📄 Employee Management Lightning Web Component (LWC)
🖥️ Linux Setup + Full Project Guide
📌 Project Overview

This project is a Lightning Web Component (LWC) built in Salesforce that allows users to manage employee records with validations:

✔ Validations Included:
Employee Name ≥ 3 characters
Employee ID > 0 and unique
Salary between 10,000 and 500,000
Valid email format
Department selection required
Joining date cannot be in the future
🐧 1. Linux System Setup
🔹 Install Node.js & npm
sudo apt update
sudo apt install nodejs npm -y

Check version:

node -v
npm -v
🔹 Install Salesforce CLI
npm install -g @salesforce/cli

Verify:

sf --version
🔹 Install VS Code (Optional but recommended)
sudo snap install code --classic
🔹 Install Salesforce Extension Pack

Open VS Code → Extensions → Install:

Salesforce Extension Pack
🔐 2. Login to Salesforce Org
sf org login web
Browser opens
Login to Developer Org
Authorize access
📁 3. Create Salesforce Project
sf project generate --name employee-management-lwc
cd employee-management-lwc
⚡ 4. Create LWC Component
sf lightning generate component --name employeeManagement --type lwc

Generated files:

force-app/main/default/lwc/employeeManagement/
✏️ 5. LWC File Contents
📄 employeeManagement.html
<template>
    <lightning-card title="Employee Management System">

        <div class="slds-p-around_medium">

            <lightning-input 
                label="Employee Name"
                value={name}
                data-field="name"
                onchange={handleChange}>
            </lightning-input>

            <lightning-input 
                label="Employee ID"
                type="number"
                value={empId}
                data-field="empId"
                onchange={handleChange}>
            </lightning-input>

            <lightning-input 
                label="Salary"
                type="number"
                value={salary}
                data-field="salary"
                onchange={handleChange}>
            </lightning-input>

            <lightning-input 
                label="Email"
                type="email"
                value={email}
                data-field="email"
                onchange={handleChange}>
            </lightning-input>

            <lightning-combobox
                label="Department"
                value={department}
                options={departmentOptions}
                data-field="department"
                onchange={handleChange}>
            </lightning-combobox>

            <lightning-input 
                type="date"
                label="Joining Date"
                value={joiningDate}
                data-field="joiningDate"
                onchange={handleChange}>
            </lightning-input>

            <lightning-button 
                label="Save Employee"
                variant="brand"
                onclick={handleSubmit}>
            </lightning-button>

            <p class="slds-text-color_error">{error}</p>

        </div>

    </lightning-card>
</template>
📄 employeeManagement.js
import { LightningElement, track } from 'lwc';

export default class EmployeeManagement extends LightningElement {

    @track name = '';
    @track empId;
    @track salary;
    @track email = '';
    @track department = '';
    @track joiningDate;
    @track error = '';

    existingIds = new Set();

    departmentOptions = [
        { label: 'IT', value: 'IT' },
        { label: 'HR', value: 'HR' },
        { label: 'Finance', value: 'Finance' },
        { label: 'Sales', value: 'Sales' }
    ];

    handleChange(event) {
        const field = event.target.dataset.field;
        this[field] = event.target.value;
    }

    validate() {

        this.error = '';

        if (!this.name || this.name.length < 3) {
            this.error = "Employee Name must be at least 3 characters.";
            return false;
        }

        if (!this.empId || this.empId <= 0) {
            this.error = "Employee ID must be greater than 0.";
            return false;
        }

        if (this.existingIds.has(this.empId)) {
            this.error = "Employee ID must be unique.";
            return false;
        }

        if (this.salary < 10000 || this.salary > 500000) {
            this.error = "Salary must be between 10,000 and 500,000.";
            return false;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(this.email)) {
            this.error = "Invalid email format.";
            return false;
        }

        if (!this.department) {
            this.error = "Please select a department.";
            return false;
        }

        const today = new Date().toISOString().split('T')[0];
        if (this.joiningDate > today) {
            this.error = "Joining date cannot be a future date.";
            return false;
        }

        return true;
    }

    handleSubmit() {
        if (this.validate()) {

            this.existingIds.add(this.empId);

            this.error = "Employee saved successfully!";

            this.name = '';
            this.empId = '';
            this.salary = '';
            this.email = '';
            this.department = '';
            this.joiningDate = '';
        }
    }
}
📄 employeeManagement.js-meta.xml
<?xml version="1.0" encoding="UTF-8"?>
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>60.0</apiVersion>
    <isExposed>true</isExposed>

    <targets>
        <target>lightning__AppPage</target>
        <target>lightning__HomePage</target>
        <target>lightning__RecordPage</target>
    </targets>
</LightningComponentBundle>
🚀 6. Deploy to Salesforce
sf project deploy start
📲 7. Add Component to UI
Open Salesforce Org
Go to App Builder
Choose Home Page / App Page

Drag:

employeeManagement
Save → Activate
🧪 8. Testing Checklist
Field	Rule
Name	≥ 3 characters
ID	> 0 & unique
Salary	10k–500k
Email	Valid format
Department	Required
Joining Date	Not future
🏁 Final Output

✔ Working LWC form
✔ Real-time validation
✔ Salesforce Lightning UI
✔ Clean deployment-ready project
🚀 STEP 1: Open Your Project in VS Code (Linux)

Go to your project folder:

cd employee-management-lwc
code .
🔐 STEP 2: Login to Salesforce Org

If not already logged in:

sf org login web
A browser will open
Login to your Developer Org
Click Allow
📦 STEP 3: Deploy Your LWC to Salesforce

From your project root folder:

sf project deploy start

👉 This uploads your LWC code to Salesforce Org.

📲 STEP 4: Open Salesforce Org

Run:

sf org open

This opens your Salesforce dashboard in browser.

🧩 STEP 5: Add Component to Lightning Page

Now inside Salesforce UI:

1. Go to:
⚙️ Setup → Lightning App Builder
2. Choose:
Home Page OR App Page
3. Click Edit
4. Drag your component:
employeeManagement

from left sidebar → drop into page

💾 STEP 6: Save and Activate
Click Save
Click Activate
▶️ STEP 7: Run / View Component

Now go to:

👉 Home Page or App Page you edited

You will see:

✔ Employee Form
✔ Input fields
✔ Save button
✔ Validation working

🧪 STEP 8: Test It

Try entering:

Name < 3 characters → ❌ error
Salary < 10000 → ❌ error
Wrong email → ❌ error
Future date → ❌ error
Correct data → ✅ success message
⚠️ If Component NOT Visible

Check these:

✔ Check deployment
sf project deploy start
✔ Check meta file includes:
<isExposed>true</isExposed>
✔ Check targets:
lightning__HomePage
lightning__AppPage
lightni
