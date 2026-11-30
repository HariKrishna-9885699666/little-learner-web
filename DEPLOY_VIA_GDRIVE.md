# Pushing Updates to GitHub via Google Drive

Use this workflow when direct `git push` is unavailable and you want to upload the project as a `.zip` through Google Drive into your GitHub repository.

---

## One-Time Setup on GitHub

1. In your GitHub repository, create `.github/workflows/import-from-gdrive.yml` (**Add file → Create new file**) with:

```yaml
name: Import code from Google Drive zip

on:
  workflow_dispatch:
    inputs:
      drive_file_id:
        description: 'Google Drive File ID of the project zip'
        required: true
        type: string
      commit_message:
        description: 'Commit message'
        required: false
        default: 'Update project from Google Drive zip'
        type: string

permissions:
  contents: write

jobs:
  import:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Install gdown
        run: pip install --quiet gdown

      - name: Download zip from Google Drive
        env:
          DRIVE_FILE_ID: ${{ inputs.drive_file_id }}
        run: |
          gdown "https://drive.google.com/uc?id=${DRIVE_FILE_ID}" -O /tmp/code.zip
          ls -lh /tmp/code.zip

      - name: Replace repo contents with zip
        run: |
          find . -maxdepth 1 ! -name '.' ! -name '.git' ! -name '.github' -exec rm -rf {} +
          unzip -q -o /tmp/code.zip -d /tmp/extracted
          # If the zip contains a single top-level folder, unwrap it
          ENTRIES=$(find /tmp/extracted -mindepth 1 -maxdepth 1 ! -name '__MACOSX')
          COUNT=$(printf '%s\n' "$ENTRIES" | grep -c . || true)
          if [ "$COUNT" -eq 1 ] && [ -d "$ENTRIES" ]; then
            cp -R "$ENTRIES"/. .
          else
            cp -R /tmp/extracted/. .
          fi
          rm -rf __MACOSX node_modules little-learner-web/node_modules little-learner-web/dist .env little-learner-web/.env

      - name: Commit and push changes
        env:
          COMMIT_MSG: ${{ inputs.commit_message }}
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add -A
          if git diff --cached --quiet; then
            echo "No changes to commit."
          else
            git commit -m "$COMMIT_MSG"
            git push
          fi

      - name: Clean up temporary files
        if: always()
        run: rm -rf /tmp/code.zip /tmp/extracted
```

2. Commit the file to `main`.

---

## Steps to Push a New Update

### 1. Create a clean zip on your Mac

Run this from `/Users/hari/Downloads/learning-companion` (excludes `node_modules`, `dist`, `.env`, `.git`, and `.DS_Store`):

```bash
cd /Users/hari/Downloads/learning-companion/little-learner-web && \
rm -f little-learner-web-upload.zip && \
zip -r little-learner-web-upload.zip . \
  -x "little-learner-web-upload.zip" \
  -x "node_modules/*" "*/node_modules/*" \
  -x "dist/*" "*/dist/*" \
  -x ".env" ".env.*" "*/.env" "*/.env.*" \
  -x ".git/*" "*/.git/*" \
  -x "*.DS_Store" "__MACOSX/*"
```

### 2. Upload to Google Drive & copy the File ID

- **First time:**
  1. Upload `learning-companion.zip` to Google Drive.
  2. Right-click the file → **Share** → set General access to **Anyone with the link (Viewer)** → **Copy link**.
  3. Extract the File ID from the link:
     `https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing`

- **Subsequent updates (faster — keeps the same File ID):**
  1. In Google Drive, right-click your existing `learning-companion.zip` → **File information → Manage versions → Upload new version**.
  2. Select the new `learning-companion.zip`. Your `<FILE_ID>` stays the same!

### 3. Run the GitHub Actions workflow

1. Open your GitHub repository → **Actions** tab.
2. Select **Import code from Google Drive zip** on the left.
3. Click **Run workflow** → paste `<FILE_ID>` (and an optional commit message) → click **Run workflow**.
4. Wait for the green checkmark. Vercel will automatically pick up the new commit and redeploy.

### 4. Clean up (optional)

- GitHub Actions automatically deletes `/tmp/code.zip` on the runner after the job finishes.
- If you don't want to keep the zip on Google Drive, delete it manually from Drive once the workflow succeeds (or keep it if you plan to use **Manage versions** for future updates).
