from PIL import Image

logo_path = r"e:\AI-Resume-Analyzer\frontend\public\neurahire-logo.png"
out_path = r"e:\AI-Resume-Analyzer\frontend\public\og-image-v6.png"

# Create a 1200 x 630 navy background
bg_color = (10, 20, 50) # Dark navy
bg = Image.new("RGBA", (1200, 630), bg_color)

# Open logo
logo = Image.open(logo_path).convert("RGBA")

# Crop to bounding box to maximize resolution
logo = logo.crop(logo.getbbox())

# Resize logo to fill the center square safely
target_height = 450
aspect_ratio = logo.width / logo.height
target_width = int(target_height * aspect_ratio)
logo = logo.resize((target_width, target_height), Image.Resampling.LANCZOS)

# Paste logo onto background, perfectly centered
x = (1200 - target_width) // 2
y = (630 - target_height) // 2
bg.paste(logo, (x, y), logo)

# Save
bg.convert("RGB").save(out_path, "PNG")
print("Saved og-image-v6.png")
