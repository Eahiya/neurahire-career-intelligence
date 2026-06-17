from PIL import Image, ImageDraw, ImageFont

logo_path = r"e:\AI-Resume-Analyzer\frontend\public\neurahire-logo.png"
out_path = r"e:\AI-Resume-Analyzer\frontend\public\og-image-v5.png"

# Create a 1200 x 630 navy background
bg_color = (10, 20, 50)
bg = Image.new("RGBA", (1200, 630), bg_color)

# Open logo and crop
logo = Image.open(logo_path).convert("RGBA")
logo = logo.crop(logo.getbbox())

# Resize logo to be crisp but not overly blown up
target_height = 280
aspect_ratio = logo.width / logo.height
target_width = int(target_height * aspect_ratio)
logo = logo.resize((target_width, target_height), Image.Resampling.LANCZOS)

# Load font
try:
    font = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 150)
except:
    font = ImageFont.load_default()

text = "NeuraHire"
draw = ImageDraw.Draw(bg)
bbox = draw.textbbox((0, 0), text, font=font)
text_width = bbox[2] - bbox[0]
text_height = bbox[3] - bbox[1]

gap = 50
total_width = target_width + gap + text_width

start_x = (1200 - total_width) // 2
logo_y = (630 - target_height) // 2

# To vertically center the text alongside the logo, we find the middle.
text_y = (630 - text_height) // 2 - (bbox[1])

# Paste logo
bg.paste(logo, (start_x, logo_y), logo)

# Draw text
draw.text((start_x + target_width + gap, text_y), text, fill="white", font=font)

# Save
bg.convert("RGB").save(out_path, "PNG")
print("Saved og-image-v5.png")
