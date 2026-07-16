def build_display_url(image_url: str, crop: dict | None) -> str:
    if not crop:
        return image_url

    try:
        x, y, w, h = int(crop["x"]), int(crop["y"]), int(crop["width"]), int(crop["height"])
    except (KeyError, TypeError, ValueError):
        return image_url

    marker = "/upload/"
    idx = image_url.find(marker)
    if idx == -1:
        return image_url

    insert_at = idx + len(marker)
    transform = f"x_{x},y_{y},w_{w},h_{h},c_crop,q_auto,f_auto/"
    return image_url[:insert_at] + transform + image_url[insert_at:]
