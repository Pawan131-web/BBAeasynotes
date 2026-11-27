import os
import sys
import json
import shutil
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

def get_paths():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    frontend_dir = os.path.dirname(script_dir)
    project_root = os.path.dirname(frontend_dir)
    content_dir = os.path.join(project_root, "content", "resources", "q paper", "TU")
    stage_dir = os.path.join(frontend_dir, ".staged_papers")
    return content_dir, stage_dir

def sanitize_sem1_page(page, scale=2):
    """
    Renders and sanitizes a 1st Semester PDF page by whiting out:
    1. Browser header bar (y < 110 on p2+, or above TRIBHUVAN on p1)
    2. Browser footer URL (bottom ~64 px)
    3. Any inline tupapers.com logos or mentions
    """
    w_pt, h_pt = page.get_size()
    img = page.render(scale=scale).to_pil()
    draw = ImageDraw.Draw(img)
    tp = page.get_textpage()

    # 1. Page 1 header vs Subsequent pages
    s_tu = tp.search("TRIBHUVAN")
    m_tu = s_tu.get_next()
    s_tu.close()

    if m_tu:
        # Page 1: White out top up to just above TRIBHUVAN
        cb = tp.get_charbox(m_tu[0])
        tu_top_px = (h_pt - cb[3]) * scale
        cutoff_y = max(0, tu_top_px - 20)
        draw.rectangle([0, 0, img.width, cutoff_y], fill="white")
    else:
        # Page 2+: White out top browser header (top 110px)
        draw.rectangle([0, 0, img.width, int(55 * scale)], fill="white")

    # 2. White out bottom footer URL (bottom 32pt * scale)
    draw.rectangle([0, img.height - int(32 * scale), img.width, img.height], fill="white")

    # 3. Search and blank any inline 'tupaper'
    for term in ["tupaper", "tupapers"]:
        s = tp.search(term)
        while True:
            m = s.get_next()
            if not m:
                break
            rects = []
            for c in range(m[0], m[0] + m[1]):
                b = tp.get_charbox(c)
                x1 = b[0] * scale
                x2 = b[2] * scale
                y1 = (h_pt - b[3]) * scale
                y2 = (h_pt - b[1]) * scale
                rects.append((x1, y1, x2, y2))
            if rects:
                min_x = min(r[0] for r in rects)
                max_x = max(r[2] for r in rects)
                min_y = min(r[1] for r in rects)
                max_y = max(r[3] for r in rects)
                # Expand box to cover left star logo and right .com domain
                draw.rectangle(
                    [
                        max(0, min_x - 50),
                        max(0, min_y - 10),
                        min(img.width, max_x + 120),
                        min(img.height, max_y + 30),
                    ],
                    fill="white",
                )
        s.close()

    return img

def main():
    content_dir, stage_dir = get_paths()
    print("=== PDF Page Extractor & Sanitizer ===")
    print(f"Content source: {content_dir}")
    print(f"Staging dir:    {stage_dir}")

    if not os.path.exists(content_dir):
        print(f"Error: Content directory not found: {content_dir}")
        sys.exit(1)

    # Clean and re-create staging dir
    if os.path.exists(stage_dir):
        shutil.rmtree(stage_dir)
    os.makedirs(stage_dir, exist_ok=True)

    # Catalog of all papers to extract
    papers_to_extract = [
        # --- SEMESTER 1 PAST PAPERS (Sanitized) ---
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1 Semester Business Mathematics I Question Paper 2023.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Business Mathematics I",
            "subjectSlug": "business-mathematics-i",
            "paperId": "business-mathematics-i-2023",
            "label": "May - June 2023",
            "year": 2023,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1 Semester Business Mathematics I Question Paper 2024.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Business Mathematics I",
            "subjectSlug": "business-mathematics-i",
            "paperId": "business-mathematics-i-2024",
            "label": "May 2024",
            "year": 2024,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester English I Question Paper 2022.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "English I",
            "subjectSlug": "english-i",
            "paperId": "english-i-2022",
            "label": "August 2022",
            "year": 2022,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester English I Question Paper 2023.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "English I",
            "subjectSlug": "english-i",
            "paperId": "english-i-2023",
            "label": "May - June 2023",
            "year": 2023,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester English I Question Paper 2024.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "English I",
            "subjectSlug": "english-i",
            "paperId": "english-i-2024",
            "label": "April 2024",
            "year": 2024,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester English I Question Paper 2026.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "English I",
            "subjectSlug": "english-i",
            "paperId": "english-i-2026",
            "label": "May 2026",
            "year": 2026,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBM 1st Semester English I Question Paper 2019.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "English I",
            "subjectSlug": "english-i",
            "paperId": "english-i-2019",
            "label": "April 2019 (BBM)",
            "year": 2019,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester Foundation Of Business Management Question Paper 2022.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Foundations of Business Management",
            "subjectSlug": "foundations-of-business-management",
            "paperId": "foundations-of-business-management-2022",
            "label": "August 2022",
            "year": 2022,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester Foundation Of Business Management Question Paper 2023.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Foundations of Business Management",
            "subjectSlug": "foundations-of-business-management",
            "paperId": "foundations-of-business-management-2023",
            "label": "May - June 2023",
            "year": 2023,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester Foundation Of Business Management Question Paper 2024.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Foundations of Business Management",
            "subjectSlug": "foundations-of-business-management",
            "paperId": "foundations-of-business-management-2024",
            "label": "May 2024",
            "year": 2024,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester Foundation Of Business Management Question Paper 2025.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Foundations of Business Management",
            "subjectSlug": "foundations-of-business-management",
            "paperId": "foundations-of-business-management-2025",
            "label": "April - May 2025",
            "year": 2025,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester IT And Applications Question Paper 2024.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "IT and Applications",
            "subjectSlug": "it-and-applications",
            "paperId": "it-and-applications-2024",
            "label": "May 2024",
            "year": 2024,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester Microeconomics Question Paper 2023.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Microeconomics for Business",
            "subjectSlug": "microeconomics-for-business",
            "paperId": "microeconomics-for-business-2023",
            "label": "May - June 2023",
            "year": 2023,
            "sanitize": True,
        },
        {
            "pdf_rel": os.path.join("1 SEM", "BBA 1st Semester Microeconomics Question Paper 2024.pdf"),
            "semester": "1",
            "category": "past",
            "subjectName": "Microeconomics for Business",
            "subjectSlug": "microeconomics-for-business",
            "paperId": "microeconomics-for-business-2024",
            "label": "May 2024",
            "year": 2024,
            "sanitize": True,
        },

        # --- MODEL QUESTIONS: SEMESTERS 1 - 8 ---
        {
            "pdf_rel": os.path.join("1 SEM", "BBA BIM and BBM 1st Sem Model Question 2022.pdf"),
            "semester": "1",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-1st-sem-2022",
            "label": "TU Model Question 2022",
            "year": 2022,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("2 sem", "BBA 2nd Semester Model Question All(1).pdf"),
            "semester": "2",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-bba-2nd-sem-model-question-1",
            "label": "TU BBA 2nd Sem Model Question Set 1",
            "year": 2024,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("2 sem", "BBA BIM BBM 2nd Semester Model Question-1.pdf"),
            "semester": "2",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-bba-2nd-sem-model-question-2",
            "label": "TU BBA & BBM 2nd Sem Model Question Set 2",
            "year": 2023,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("3 sem", "Model Question for BBA 3rd Semester2023.pdf"),
            "semester": "3",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-3rd-sem-2023",
            "label": "TU Model Question 2023",
            "year": 2023,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("4 sem", "TU BBA BIM and BBM 4th Sem Model Question 2024.pdf"),
            "semester": "4",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-4th-sem-2024",
            "label": "TU Model Question 2024",
            "year": 2024,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("5 sem", "TU-BBA-5thSemModelQuestion-2024.pdf"),
            "semester": "5",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-5th-sem-2024",
            "label": "TU Model Question 2024",
            "year": 2024,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("6 sem", "TU Model Question for BBA 6th Semester 2025.pdf"),
            "semester": "6",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-6th-sem-2025",
            "label": "TU Model Question 2025",
            "year": 2025,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("7 sem", "TUBBA7th SemModelQuestion2025.pdf"),
            "semester": "7",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-7th-sem-2025",
            "label": "TU Model Question 2025",
            "year": 2025,
            "sanitize": False,
        },
        {
            "pdf_rel": os.path.join("8 sem", "Model Question for BBBA  8th Semester Final.pdf"),
            "semester": "8",
            "category": "model",
            "subjectName": "Model Question Collection",
            "subjectSlug": "model-question-collection",
            "paperId": "tu-model-question-8th-sem-2025",
            "label": "TU Model Question 2025",
            "year": 2025,
            "sanitize": False,
        },
    ]

    manifest_output = []

    for item in papers_to_extract:
        pdf_path = os.path.join(content_dir, item["pdf_rel"])
        if not os.path.exists(pdf_path):
            print(f"Warning: File not found: {pdf_path}")
            continue

        doc = pdfium.PdfDocument(pdf_path)
        page_count = len(doc)
        print(f"Processing: {item['paperId']} ({page_count} pages) [sanitize={item['sanitize']}]")

        paper_stage_dir = os.path.join(stage_dir, f"sem-{item['semester']}", item["category"], item["paperId"])
        os.makedirs(paper_stage_dir, exist_ok=True)

        staged_pages = []

        for p_idx in range(page_count):
            page = doc[p_idx]
            if item["sanitize"]:
                img = sanitize_sem1_page(page, scale=2)
            else:
                img = page.render(scale=2).to_pil()

            page_num = p_idx + 1
            out_name = f"{item['paperId']}-p{page_num}.png"
            out_path = os.path.join(paper_stage_dir, out_name)
            img.save(out_path, format="PNG")
            staged_pages.append(out_path)

        manifest_output.append({
            "semester": item["semester"],
            "category": item["category"],
            "subjectName": item["subjectName"],
            "subjectSlug": item["subjectSlug"],
            "paperId": item["paperId"],
            "label": item["label"],
            "year": item["year"],
            "pages": staged_pages,
        })

    out_json = os.path.join(stage_dir, "staged_manifest.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(manifest_output, f, indent=2)

    print(f"\nExtraction complete! Staged manifest: {out_json}")
    print(f"Total Papers Extracted: {len(manifest_output)}")

if __name__ == "__main__":
    main()
