# METAOS Master System Architecture Specification: Multimodal File Processing Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-30-FILE-PROCESSING`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: File Ingestion, Extraction & Processing Architecture Standard  

---

## 1. Executive Summary
The File Processing Engine (`@metaos/rag-engine/files`) handles file uploads, media extraction, document parsing, and security sanitization across METAOS. It processes user-uploaded ad creative images (PNG, JPG, WEBP), ad video assets (MP4, MOV), brand guidelines (PDF, DOCX, Markdown), and CSV export spreadsheets, preparing sanitized media and text representations for sub-agent analysis.

---

## 2. Secure File Ingestion Pipeline

```mermaid
graph TD
    UserUpload[File Upload: Image / Video / PDF / CSV] --> VirusScanner[Stage 1: Antivirus & Magic Byte Verification]
    VirusScanner -- "Clean File" --> Sanitizer[Stage 2: Metadata Sanitizer & EXIF Scrubbing]
    VirusScanner -- "Infected / Invalid Bytes" --> Quarantine[Reject & Quarantine File]

    Sanitizer --> ObjectStorage[Stage 3: Encrypted Object Storage S3/GCS]
    ObjectStorage --> Parser[Stage 4: Format Parser - PDF/OCR/FFmpeg]
    Parser --> VectorPipeline[Stage 5: RAG Indexing & Vector Embedding]
```

---

## 3. Supported File Formats & Parser Mapping

| Format | Maximum Size | Primary Extractor | Subsystem Destination |
| :--- | :---: | :--- | :--- |
| **PDF / DOCX** | 25 MB | `pdf-parse` / `mammoth` | Knowledge Library & Hybrid RAG Engine |
| **PNG / JPG / WEBP**| 15 MB | Sharp + Tesseract OCR | Multimodal Visual Intelligence Engine |
| **MP4 / MOV** | 100 MB | FFmpeg (Keyframe Extraction) | Multimodal Video Hook Analyzer |
| **CSV / XLSX** | 50 MB | `papaparse` Stream | Analytics & Bulk Reporting Engine |

---

## 4. Security, MIME-Type Validation & Storage Isolation
1. **Magic Byte Verification**: File types are validated strictly by inspecting raw binary headers (magic bytes), ignoring client-supplied file extensions.
2. **Encrypted Object Storage**: Uploaded assets are stored in private AWS S3 / GCP Cloud Storage buckets using server-side encryption (SSE-KMS). Direct public bucket access is prohibited; client viewing uses time-bounded presigned URLs (15-minute expiration).

---

## 5. References to Related Documents
- [23_KNOWLEDGE_LIBRARY_AND_PIPELINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/23_KNOWLEDGE_LIBRARY_AND_PIPELINE.md)
- [27_MULTIMODAL_INTELLIGENCE_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/27_MULTIMODAL_INTELLIGENCE_ENGINE.md)
