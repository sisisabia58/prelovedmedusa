export function loadScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) {
    return
  }

  const script = document.createElement("script")
  script.src = src
  script.type = "text/javascript"
  Object.entries(attrs).forEach(([key, value]) => {
    script.setAttribute(key, value)
  })
  document.body.appendChild(script)
}
