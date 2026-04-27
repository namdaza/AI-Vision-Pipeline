# 👁️ AI-Vision-Pipeline

An End-to-End Computer Vision implementation designed for real-time **Image Classification** (e.g. Dogs, Cats) and **Industrial Product Defect Detection**. 

This repository serves as a foundational starter blueprint for deploying PyTorch/TensorFlow deep learning architectures through web APIs to modern user experiences.

---

## 🚀 Key Features

* **Dual Operation Modes**:
  * **General Classification**: Categorizes uploaded items leveraging standard ImageNet benchmarks (1,000 discrete classes).
  * **Defect Quality Inspection**: Assesses components using simulated logic identifying anomalies.
* **Streamlined Google Colab Training**: Runnable template provided for transfer-learning workloads.
* **Modern Interface**: Supports standard file drag-and-drop mechanisms as well as local device video capture protocols.

---

## 🛠️ Tech Stack

* **Machine Learning**: `PyTorch`, `Torchvision` (Pre-trained MobileNetV2)
* **Backend Framework**: `FastAPI` + `Uvicorn`
* **Client Portal**: Modern HTML5, Vanilla JavaScript & HSL/CSS token layers.

---

## 📁 Repository Blueprint

```
AI-Vision-Pipeline/
├── data/                    # Sample dataset hierarchy
├── notebooks/
│   └── train_colab.ipynb    # Workspace for training deployment
├── src/
│   ├── backend.py           # Endpoint routers
│   └── static/
│       ├── index.html       # Client viewport
│       ├── style.css        # Interactive style rules
│       └── script.js        # DOM data bindings
├── requirements.txt         # Core dependencies
└── README.md                # Reference docs
```

---

## ⚙️ Quickstart Installation

Ensure Python 3.9+ environments are configured.

1. **Clone workspace locally**:
   ```bash
   git clone https://github.com/namdaza/AI-Vision-Pipeline.git
   cd AI-Vision-Pipeline
   ```

2. **Initialize dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Deploy Backend**:
   ```bash
   uvicorn src.backend:app --reload --port 8000
   ```

4. **Navigate**:
   Launch `http://127.0.0.1:8000` via preferred web platforms.

---

## 🧠 End-to-End Pipeline Architecture

### Phase 1: Annotation
Organize images strictly within designated subfolders:
```
dataset/
├── train/
│   ├── defective/
│   └── normal/
└── val/
```

### Phase 2: Evaluation
Run automated scripts inside the `notebooks/train_colab.ipynb` files.

---

**Developed by namdaza.** Contributions welcome.
