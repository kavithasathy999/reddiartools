import re

# Update CSS
css_path = 'src/pages/ContactPage.css'
with open(css_path, 'r', encoding='utf-8') as f:
    css_content = f.read()

# Fix icon-box to have fixed width/height
css_content = re.sub(
    r'\.icon-box\s*\{\s*padding:\s*0\.75rem;\s*background-color:\s*#fef2f2;\s*border-radius:\s*50%;\s*display:\s*flex;\s*align-items:\s*center;\s*justify-content:\s*center;\s*\}',
    r'.icon-box {\n  width: 44px;\n  height: 44px;\n  flex-shrink: 0;\n  background-color: #fef2f2;\n  border-radius: 50%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}',
    css_content
)

# Fix label-text margin
css_content = re.sub(
    r'\.label-text\s*\{\s*font-size:\s*0\.75rem;\s*font-weight:\s*700;\s*text-transform:\s*uppercase;\s*color:\s*#0060aa;\s*margin-bottom:\s*0\.25rem;\s*\}',
    r'.label-text {\n  font-size: 0.75rem;\n  font-weight: 700;\n  text-transform: uppercase;\n  color: #0060aa;\n  margin: 0 0 0.25rem 0;\n}',
    css_content
)

# Fix country code width and padding
css_content = re.sub(
    r'width:\s*118px;\s*display:\s*flex;\s*align-items:\s*center;\s*\}',
    r'width: 85px;\n  display: flex;\n  align-items: center;\n}',
    css_content
)

css_content = re.sub(
    r'padding-left:\s*140px\s*!important;',
    r'padding-left: 112px !important;',
    css_content
)

# Fix info-link
css_content = re.sub(
    r'\.info-link\s*\{\s*font-weight:\s*600;\s*color:\s*#111827;\s*text-decoration:\s*none;\s*transition:\s*color\s*0\.2s;\s*\}',
    r'.info-link {\n  font-weight: 600;\n  color: #111827;\n  text-decoration: none;\n  transition: color 0.2s;\n  display: inline-block;\n  margin: 0;\n}',
    css_content
)

with open(css_path, 'w', encoding='utf-8') as f:
    f.write(css_content)

# Update JSX
jsx_path = 'src/pages/ContactPage.jsx'
with open(jsx_path, 'r', encoding='utf-8') as f:
    jsx_content = f.read()

# Replace MapPin block
old_mappin = """                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                  <MapPin className="text-red-600" size={24} style={{ marginTop: '4px' }} />
                  <div>
                    <p className="label-text">Address</p>
                    <p style={{ color: '#374151', fontWeight: 500, lineHeight: 1.6 }}>"""

new_mappin = """                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'flex-start' }}>
                  <div className="icon-box"><MapPin className="text-red-600" size={20} /></div>
                  <div style={{ paddingTop: '2px' }}>
                    <p className="label-text">Address</p>
                    <p style={{ color: '#374151', fontWeight: 500, lineHeight: 1.6, margin: 0 }}>"""

jsx_content = jsx_content.replace(old_mappin, new_mappin)

# Replace Info links flex column
old_infolink = """                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <a href="tel:+919940384464" className="info-link">+91 9940384464</a>
                        <a href="tel:+04446606205" className="info-link">044 46606205</a>
                      </div>"""

new_infolink = """                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <a href="tel:+919940384464" className="info-link">+91 9940384464</a>
                        <a href="tel:+04446606205" className="info-link">044 46606205</a>
                      </div>"""

jsx_content = jsx_content.replace(old_infolink, new_infolink)

with open(jsx_path, 'w', encoding='utf-8') as f:
    f.write(jsx_content)

print('Updated both files successfully.')
