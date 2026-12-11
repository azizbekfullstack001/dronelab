# KiCad StepUp VRML (.wrl) -> GLB. Birlik: Sxema Lab pikseli (1 px = 0.254 mm); KiCad 1 birlik = 2.54 mm = 10 px.
# O'qlar: KiCad (X, Y, Z yuqoriga) -> sahna (x = X, y = Z, z = -Y). Bir xil materialdagi shakllar bitta primitivga birlashadi.
import sys, re, json, struct, math

def parse(txt):
    mats, order, shapes = {}, [], []
    pos = 0
    for m in re.finditer(r'Shape\s*\{', txt):
        pass
    blocks = re.split(r'\bShape\s*\{', txt)[1:]
    for b in blocks:
        md = re.search(r'material\s+DEF\s+(\S+)\s+Material\s*\{([^}]*)\}', b)
        mu = re.search(r'material\s+USE\s+(\S+)', b)
        if md:
            name, body = md.group(1), md.group(2)
            g = lambda k, d: [float(x) for x in re.search(k + r'\s+([-\d.eE\s]+?)(?=\s+[a-zA-Z]|$)', body).group(1).split()] if re.search(k, body) else d
            mats[name] = {'diffuse': g('diffuseColor', [0.7, 0.7, 0.7])[:3], 'transparency': g('transparency', [0])[0], 'shininess': g('shininess', [0.2])[0], 'specular': g('specularColor', [0.2, 0.2, 0.2])[:3]}
            mname = name
        elif mu: mname = mu.group(1)
        else: mname = None
        pt = re.search(r'point\s*\[([^\]]*)\]', b)
        ci = re.search(r'coordIndex\s*\[([^\]]*)\]', b)
        if not (pt and ci and mname): continue
        P = [float(x) for x in re.split(r'[\s,]+', pt.group(1).strip()) if x]
        I = [int(x) for x in re.split(r'[\s,]+', ci.group(1).strip()) if x]
        V = [(P[i], P[i + 2], -P[i + 1]) for i in range(0, len(P) - 2, 3)]
        tris, face = [], []
        for k in I:
            if k < 0:
                for j in range(1, len(face) - 1): tris.append((face[0], face[j], face[j + 1]))
                face = []
            else: face.append(k)
        shapes.append((mname, V, tris))
        if mname not in order: order.append(mname)
    return mats, order, shapes

def build(mats, order, shapes, out):
    S = 10.0
    bin_, views, accs, prims, gmats = bytearray(), [], [], [], []
    def add(data, target):
        while len(bin_) % 4: bin_.append(0)
        off = len(bin_); bin_.extend(data); views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target}); return len(views) - 1
    for mi, mn in enumerate(order):
        pos, nrm = [], []
        for name, V, tris in shapes:
            if name != mn: continue
            for a, b, c in tris:
                A, B, C = [tuple(x * S for x in V[i]) for i in (a, b, c)]
                u = [B[i] - A[i] for i in range(3)]; v = [C[i] - A[i] for i in range(3)]
                n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
                l = math.sqrt(sum(x * x for x in n)) or 1; n = [x / l for x in n]
                for p in (A, B, C): pos.extend(p); nrm.extend(n)
        if not pos: continue
        cnt = len(pos) // 3
        mn3 = [min(pos[i::3]) for i in range(3)]; mx3 = [max(pos[i::3]) for i in range(3)]
        vp = add(struct.pack('<%df' % len(pos), *pos), 34962); accs.append({'bufferView': vp, 'componentType': 5126, 'count': cnt, 'type': 'VEC3', 'min': mn3, 'max': mx3})
        vn = add(struct.pack('<%df' % len(nrm), *nrm), 34962); accs.append({'bufferView': vn, 'componentType': 5126, 'count': cnt, 'type': 'VEC3'})
        m = mats.get(mn, {'diffuse': [0.7] * 3, 'transparency': 0, 'shininess': 0.2, 'specular': [0.2] * 3})
        metal = mn.upper().startswith(('PIN', 'MET', 'GOLD', 'SILVER')) or (sum(m['specular']) / 3 > 0.3 and max(m['diffuse']) - min(m['diffuse']) < 0.08)
        gm = {'name': mn, 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorFactor': m['diffuse'] + [1 - m['transparency']], 'metallicFactor': 0.85 if metal else 0.0, 'roughnessFactor': max(0.15, 1 - m['shininess']) if not metal else 0.3}}
        if m['transparency'] > 0.01: gm['alphaMode'] = 'BLEND'
        gmats.append(gm)
        prims.append({'attributes': {'POSITION': len(accs) - 2, 'NORMAL': len(accs) - 1}, 'material': len(gmats) - 1})
    gl = {'asset': {'version': '2.0', 'generator': 'wrl2glb (KiCad 3D library, CC-BY-SA 4.0)'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}], 'meshes': [{'primitives': prims}], 'materials': gmats, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
    js = json.dumps(gl, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    while len(bin_) % 4: bin_.append(0)
    total = 12 + 8 + len(js) + 8 + len(bin_)
    with open(out, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total)); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js); f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)
    return len(prims), total

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    mats, order, shapes = parse(open(src, encoding='utf-8', errors='replace').read())
    n, size = build(mats, order, shapes, dst)
    print(dst, 'primitives', n, 'bytes', size, 'materials', order)
