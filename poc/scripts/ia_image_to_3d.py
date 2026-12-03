"""Tenta gerar um GLB a partir de 1 foto usando Spaces abertos do Hugging Face.

Testado em 03/12/2026 sem conta (anônimo): não gerou nada.
  - microsoft/TRELLIS: Space em CONFIG_ERROR (versão do torch incompatível com ZeroGPU).
  - tencent/Hunyuan3D-2 e VAST-AI/TripoSG: "exceeded your ZeroGPU quota" (cota anônima 0).
Com uma conta HF grátis, exporte HF_TOKEN no seu terminal (não comite) e rode de novo.

Uso:
    pip install gradio_client
    python3 poc/scripts/ia_image_to_3d.py triposg entrada.png saida/
    python3 poc/scripts/ia_image_to_3d.py hunyuan entrada.png saida/
A entrada ideal: PNG quadrado, fundo removido, peça centralizada (sem etiqueta de marca).
"""

import json
import os
import sys
import time

from gradio_client import Client, handle_file


def run(name: str, src: str, out: str) -> None:
    token = os.environ.get("HF_TOKEN")  # opcional; nunca escreva o token em arquivo
    os.makedirs(out, exist_ok=True)
    t0 = time.time()
    if name == "triposg":
        c = Client("VAST-AI/TripoSG", hf_token=token, download_files=out)
        img = handle_file(src)
        c.predict(api_name="/start_session")
        seg = c.predict(img, api_name="/run_segmentation")
        seg_img = handle_file(seg["path"] if isinstance(seg, dict) else seg)
        # seed, passos, guidance, simplificar, n. de faces
        glb = c.predict(seg_img, 0, 50, 7.0, True, 100000, api_name="/image_to_3d")
        res = c.predict(img, handle_file(glb), 0, api_name="/run_texture")
    elif name == "hunyuan":
        c = Client("tencent/Hunyuan3D-2", hf_token=token, download_files=out)
        # caption, imagem, (vistas extras x4), passos, guidance, seed, octree, remover fundo, faces, aleatório
        res = c.predict(None, handle_file(src), None, None, None, None, 30, 5.0, 1234, 256, True, 8000, False,
                        api_name="/generation_all")
    else:
        raise SystemExit(f"modelo desconhecido: {name} (use triposg ou hunyuan)")
    print(json.dumps(res, default=str)[:2000])
    print(f"ok em {time.time() - t0:.0f}s; arquivos em {out}")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    run(sys.argv[1], sys.argv[2], sys.argv[3])
