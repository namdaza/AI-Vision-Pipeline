# 📊 Dataset & Labeling Guidelines

This guide explains how to prepare data for training custom Computer Vision models.

## 1. Image Classification (Used in this project)
The simplest way to prepare a classification dataset is the **ImageFolder** format. 

### Folder Structure
You do not need separate annotation files. The folder name acts as the label.
```
dataset/
├── train/
│   ├── cat/
│   │   ├── cat_001.jpg
│   │   └── cat_002.jpg
│   └── dog/
│       ├── dog_001.jpg
│       └── dog_002.jpg
└── val/
    ├── cat/
    └── dog/
```

## 2. Object Detection (Finding bounding boxes)
If you want to detect *where* a defect or object is, you need bounding box labels.

### A. YOLO Format (.txt)
Each image has a matching `.txt` file with the same name.
* **Content**: `<object-class> <x_center> <y_center> <width> <height>` (normalized between 0 and 1).
* **Example (`cat_001.txt`)**: `0 0.512 0.421 0.210 0.350`

### B. COCO Format (.json)
A single JSON file stores metadata for all images and bounding boxes. Highly standard for large-scale evaluation.

## 🏷️ Recommended Labeling Tools
* [Roboflow](https://roboflow.com/) (Web-based, free tier, highly recommended for beginners)
* [Label Studio](https://label-studio.io/) (Open-source, self-hosted)
* [CVAT](https://www.cvat.ai/) (Computer Vision Annotation Tool)
