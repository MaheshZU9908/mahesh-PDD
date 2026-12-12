import os
from PIL import Image, ImageDraw

selected_img_path = r"C:\Users\Lakshmi\.gemini\antigravity\brain\a3125522-7f21-4f35-be22-7f04158625dd\.user_uploaded\media_1793716217594_a02efabc.jpg"
out_dir_desktop = r"C:\Users\Lakshmi\Desktop\PathoAI_Logos"
res_dir = r"C:\Users\Lakshmi\Desktop\Mike\android-app\src\main\res"

img = Image.open(selected_img_path).convert("RGBA")

# 1. Save 4K Master PNG
img_4k = img.resize((3840, 3840), Image.Resampling.LANCZOS)
img_4k.save(os.path.join(out_dir_desktop, "PathoAI_Logo_4K_Master.png"), "PNG", quality=100)
print("Saved 4K Master PNG")

# 1024x1024 HQ Icon
img_1024 = img.resize((1024, 1024), Image.Resampling.LANCZOS)
img_1024.save(os.path.join(out_dir_desktop, "PathoAI_Logo_1024x1024.png"), "PNG")

# 512x512 Play Store Icon
img_512 = img.resize((512, 512), Image.Resampling.LANCZOS)
img_512.save(os.path.join(out_dir_desktop, "ic_launcher-web.png"), "PNG")

# Function to create circular/round icon with smooth anti-aliased edge
def create_round_icon(src_img, size):
    scale = 4
    large_size = size * scale
    large_img = src_img.resize((large_size, large_size), Image.Resampling.LANCZOS)
    mask = Image.new('L', (large_size, large_size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, large_size, large_size), fill=255)
    
    output = Image.new('RGBA', (large_size, large_size), (0, 0, 0, 0))
    output.paste(large_img, (0, 0), mask=mask)
    return output.resize((size, size), Image.Resampling.LANCZOS)

# Android Mipmap densities
densities = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

for folder_name, size in densities.items():
    folder_path = os.path.join(res_dir, folder_name)
    os.makedirs(folder_path, exist_ok=True)
    
    # Square / squircle icon
    sq = img.resize((size, size), Image.Resampling.LANCZOS)
    sq.save(os.path.join(folder_path, "ic_launcher.png"), "PNG")
    
    # Round icon
    rnd = create_round_icon(img, size)
    rnd.save(os.path.join(folder_path, "ic_launcher_round.png"), "PNG")
    print(f"Generated {folder_name} ({size}x{size})")

# Also update web app favicon/icon
web_icon_path = r"C:\Users\Lakshmi\Desktop\Mike\frontend\public\icon.png"
img.resize((192, 192), Image.Resampling.LANCZOS).save(web_icon_path, "PNG")

print("All Android launcher icons successfully updated with the chosen medical design!")

