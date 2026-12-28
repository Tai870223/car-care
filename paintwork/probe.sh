set -x
mkdir -p /tmp/d; cd /tmp/d
curl -sSL -o hitl.zip -w '%{http_code} %{size_download}\n' "https://www.kaggle.com/api/v1/datasets/download/humansintheloop/car-parts-and-car-damages"
curl -sSL -o seg.zip -w '%{http_code} %{size_download}\n' "https://www.kaggle.com/api/v1/datasets/download/intelecai/car-segmentation"
curl -sS "https://www.kaggle.com/api/v1/datasets/view/humansintheloop/car-parts-and-car-damages" | head -c 1500; echo
curl -sS "https://www.kaggle.com/api/v1/datasets/view/intelecai/car-segmentation" | head -c 1500; echo
curl -sS "https://huggingface.co/api/datasets/moondream/car_part_damage" | head -c 1500; echo
file *.zip; unzip -l hitl.zip | head -30; unzip -l hitl.zip | tail -3; unzip -l seg.zip | head -12; unzip -l seg.zip | tail -2
