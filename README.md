# GramConnect — Cloud-Native MERN Civic Governance Platform

A full-stack **MERN** (**M**ongoDB Atlas, **E**xpress.js, **R**eact.js, **N**ode.js) civic-tech platform for rural & semi-urban India, architected with **AWS Cloud Services**, **Generative AI (AWS Bedrock)**, **Docker**, **Kubernetes (EKS)**, and **Terraform IaC**.

> **Current Environment Status (`Zero-Cost Local Mode`):**
> The cloud infrastructure in `infra/terraform/` and `infra/k8s/` was provisioned and verified on **AWS (`ap-south-1`)** (`EC2 + k3s + ECR + S3 + VPC + IAM`), then torn down via `terraform destroy` to prevent ongoing AWS charges. The application runs locally or via **Vercel** using **MongoDB Atlas (M0 Free Tier)** + automatic local service fallbacks (`ENABLE_AWS_*=false`).

---

## Application Previews

| Citizen Portal Dashboard | Admin Executive Overview |
| :---: | :---: |
| ![Citizen Dashboard](docs/screenshots/citizen-dashboard.jpg) | ![Admin Dashboard](docs/screenshots/admin-dashboard.jpg) |

**Geo-Spatial Issue Heat Map (Admin Command Center)**

![Geo-Spatial Issue Heat Map](docs/screenshots/admin-heatmap.jpg)

---

## Cloud & Application Architecture

```mermaid
flowchart LR
    U[Citizen / Official Browser] --> ALB[AWS ALB Ingress]
    ALB -->|/*| FE[React + Nginx Pods on EKS]
    ALB -->|/api/*| BE[Node + Express Pods on EKS]
    BE --> DB[(MongoDB Atlas M0)]
    BE --> Bedrock[AWS Bedrock - Claude 3 Haiku]
    BE --> S3[AWS S3 - Voice Notes]
    BE --> SNS[AWS SNS - OTP SMS]
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React.js (`18.3`), React Router (`v7`), Vite (`6.3`), Tailwind CSS (`4.1`), Leaflet, Recharts, Axios |
| **Backend** | Node.js, Express.js (`4.21`), JWT + `bcryptjs`, Multer (`2.x`), `node-cron` |
| **Database** | **MongoDB Atlas** (`mongodb+srv://...`) via Mongoose (`8.9`) |
| **AWS Services** | **EC2 (Free Tier + k3s)**, **ECR**, **VPC**, **S3**, **Bedrock (Claude 3 Haiku)**, **SNS**, **IAM** |
| **DevOps & IaC** | **Docker**, **Docker Compose**, **Kubernetes (`infra/k8s/`)**, **Terraform (`infra/terraform/`)**, **GitHub Actions** |

---

## AWS Services & Zero-Cost Local Fallbacks

Each AWS integration in `server/services/` switches cleanly between **Cloud Mode** (`ENABLE_AWS_*=true`) and **Local Mode** (`ENABLE_AWS_*=false`):

| AWS Service | Purpose in Production | Local Fallback (`ENABLE_AWS_*=false`) | Implementation |
|---|---|---|---|
| **AWS Bedrock** | AI complaint categorization, priority, sentiment, official action & chatbot | Deterministic NLP heuristic triage engine | [aiService.js](server/services/aiService.js) |
| **AWS S3** | Stores citizen multilingual `.webm` voice notes in `ap-south-1` | Stores `.webm` audio files in `server/uploads/` | [storageService.js](server/services/storageService.js) |
| **AWS SNS** | Dispatches 6-digit Satisfaction Lock OTP SMS to citizen phones | Logs simulated SMS & OTP to backend console | [notificationService.js](server/services/notificationService.js) |
| **AWS EKS / ECR / VPC / IAM** | Managed Kubernetes pods, HPA autoscaling, ALB Ingress, private container registry | Docker Compose (`docker-compose.yml`) or `npm run dev` | [infra/terraform/](infra/terraform/) & [infra/k8s/](infra/k8s/) |

---

## Multi-Page Application Architecture (11 Routes)

- **Authentication Portals:** Citizen Login (`/`), Citizen Registration (`/register`), Official Admin Login (`/admin/login`)
- **Citizen Portal:** Dashboard (`/citizen/dashboard`), File Complaint (`/citizen/file-complaint`), My Complaints & Ratings (`/citizen/my-tickets`), Village Transparency Feed & Upvotes (`/citizen/community`)
- **Admin Command Center:** Executive Overview (`/admin/dashboard`), Approval & Triage Queue (`/admin/tickets`), Geo Issue Heat Map (`/admin/heatmap`), Escalation Matrix & Directory (`/admin/escalations`)

---

## Running Locally (Zero AWS Cost)

### 1. Configure `server/.env`
Set your MongoDB Atlas `MONGO_URI` and keep `ENABLE_AWS_*=false` (see `server/.env.example`).

### 2. Start Backend & Frontend
```bash
# Terminal 1 (Backend - http://localhost:5000)
cd server
npm install
npm run dev

# Terminal 2 (Frontend - http://localhost:3000)
cd client
npm install
npm run dev
```

### Default Demo Accounts (Auto-Seeded in MongoDB Atlas)
- **Citizen:** `citizen@gramconnect.in` / `Citizen@123`
- **Admin:** `admin@gramconnect.in` / `Admin@123`

---

## Container & Cloud Deployment Commands (AWS)

### Local Containers (Docker Compose)
```bash
docker compose up --build
```

### Provision AWS Infrastructure (Terraform)
```bash
cd infra/terraform
terraform init
terraform plan
terraform apply

# Tear down all AWS resources to stop billing:
terraform destroy
```

### Deploy to AWS EKS (Kubernetes)
```bash
aws eks update-kubeconfig --region ap-south-1 --name gramconnect-eks
kubectl apply -f infra/k8s/namespace.yaml
kubectl apply -f infra/k8s/configmap.yaml
# Create secret from infra/k8s/secret.yaml.example first, then:
kubectl apply -f infra/k8s/backend.yaml
kubectl apply -f infra/k8s/frontend.yaml
kubectl apply -f infra/k8s/hpa.yaml
kubectl apply -f infra/k8s/ingress.yaml
```
