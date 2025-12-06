import pdfplumber
import re
from typing import Dict, List, Tuple


class PDFToMarkdownConverter:
    def __init__(self, settings: Dict):
        self.settings = settings
        self.table_detection = settings.get('tableDetection', True)
        self.heading_detection = settings.get('headingDetection', True)
        self.heading_style = settings.get('headingStyle', 'atx')

    def convert(self, pdf_path: str) -> str:
        markdown_content = []

        try:
            with pdfplumber.open(pdf_path) as pdf:
                for page_num, page in enumerate(pdf.pages, 1):
                    markdown_content.append(f"\n## Page {page_num}\n")

                    if self.table_detection:
                        tables = page.extract_tables()
                        if tables:
                            for table in tables:
                                markdown_content.append(self._convert_table_to_markdown(table))
                                markdown_content.append("\n")

                    text = page.extract_text()
                    if text:
                        if self.heading_detection:
                            text = self._detect_and_format_headings(text)
                        markdown_content.append(text)
                        markdown_content.append("\n")

        except Exception as e:
            raise Exception(f"Failed to convert PDF: {str(e)}")

        return self._clean_markdown("\n".join(markdown_content))

    def _convert_table_to_markdown(self, table: List[List]) -> str:
        if not table or not table[0]:
            return ""

        markdown_table = []

        header = table[0]
        markdown_table.append("| " + " | ".join(str(cell or "") for cell in header) + " |")
        markdown_table.append("| " + " | ".join("---" for _ in header) + " |")

        for row in table[1:]:
            if row:
                markdown_table.append("| " + " | ".join(str(cell or "") for cell in row) + " |")

        return "\n".join(markdown_table)

    def _detect_and_format_headings(self, text: str) -> str:
        lines = text.split('\n')
        formatted_lines = []

        for i, line in enumerate(lines):
            stripped = line.strip()

            if not stripped:
                formatted_lines.append(line)
                continue

            if self._is_likely_heading(stripped, i, lines):
                level = self._determine_heading_level(stripped)

                if self.heading_style == 'atx':
                    formatted_lines.append(f"{'#' * level} {stripped}")
                else:
                    formatted_lines.append(stripped)
                    if level == 1:
                        formatted_lines.append("=" * len(stripped))
                    else:
                        formatted_lines.append("-" * len(stripped))
            else:
                formatted_lines.append(line)

        return '\n'.join(formatted_lines)

    def _is_likely_heading(self, line: str, index: int, all_lines: List[str]) -> bool:
        if len(line) > 100:
            return False

        if line.isupper() and len(line.split()) <= 10:
            return True

        if len(line.split()) <= 8 and line[0].isupper():
            if index + 1 < len(all_lines) and not all_lines[index + 1].strip():
                return True

        if re.match(r'^[\d.]+\s+[A-Z]', line):
            return True

        return False

    def _determine_heading_level(self, line: str) -> int:
        if line.isupper():
            return 1

        if re.match(r'^\d+\.?\s+', line):
            depth = line.split('.')[0].count('.') + 1
            return min(depth + 1, 6)

        if len(line.split()) <= 4:
            return 2

        return 3

    def _clean_markdown(self, content: str) -> str:
        content = re.sub(r'\n{3,}', '\n\n', content)

        content = re.sub(r'[ \t]+\n', '\n', content)

        lines = content.split('\n')
        cleaned_lines = []
        for line in lines:
            if line.strip():
                cleaned_lines.append(line)
            elif cleaned_lines and cleaned_lines[-1]:
                cleaned_lines.append('')

        return '\n'.join(cleaned_lines).strip()
