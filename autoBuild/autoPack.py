import os
import re
import zipfile
import shutil  # 导入 shutil 用于文件移动

def read_index_html(file_path):
    with open(file_path, 'r', encoding='utf-8') as file:
        content = file.read()
    return content

def write_html_file(content, ad_type, gg_url, file_name, zip_name, folder_name):
    try:
        replaced_content = content.replace(
            'window["AD_TYPE"]=""',
            f'window["AD_TYPE"]="{ad_type}"')

        if ad_type == "UNITY":
            replaced_content = replaced_content.replace(
                'window["GGURL"]=""',
                f'window["GGURL"]="{gg_url}";\nfunction u_a(){{mraid.open()}};')
        if ad_type == "IRONSOURCES":
            replaced_content = replaced_content.replace(
                'window["GGURL"]=""',
                f'window["GGURL"]="{gg_url}";\nfunction u_a(){{mraid.open()}};')
        else:
            replaced_content = replaced_content.replace(
                'window["GGURL"]=""',
                f'window["GGURL"]="{gg_url}";')

        if replaced_content:
            if ad_type in ['MTG', 'KWAI']:
                # 创建临时 HTML 文件
                temp_file_name = file_name
                with open(temp_file_name, 'w', encoding='utf-8') as file:
                    file.write(replaced_content)
                # 创建 ZIP 文件
                with zipfile.ZipFile(zip_name, 'w') as zipf:
                    zipf.write(temp_file_name)
                # 删除临时 HTML 文件
                os.remove(temp_file_name)
                # 移动 ZIP 文件到对应的文件夹
                shutil.move(zip_name, os.path.join(folder_name, zip_name))
                print(f"压缩包 {zip_name} 已成功生成并移动到 {folder_name} 文件夹。")
            else:
                # 对于非 MTG 和 KWAI 类型，直接写入 HTML 文件
                with open(file_name, 'w', encoding='utf-8') as file:
                    file.write(replaced_content)
                # 移动 HTML 文件到对应的文件夹
                shutil.move(file_name, os.path.join(folder_name, file_name))
                print(f"文件 {file_name} 已成功生成并移动到 {folder_name} 文件夹。")
        else:
            print('内容替换失败。')

    except Exception as e:
        print(f"异常: {e}")

if __name__ == "__main__":
    file_path = '../build/index.html'
    content = read_index_html(file_path)

    gg_url = input("请输入输出的链接:")
    pack_name = input("请输入打包名字")
    ad_types = ["UNITY", "MTG", "KWAI", "APPLOVIN", "IRONSOURCES"]
    ad_arr = ["Unity", "Mintegral", "Kwai", "AppLovin", "ironSource"]
    folder_Arr = ["Unity", "Mintegral", "Kwai", "AppLovin", "ironSource"]

    for idx, ad_type in enumerate(ad_types):
        os.mkdir(folder_Arr[idx])
        file_name = f"{pack_name}__xsm__{ad_arr[idx]}.html"
        zip_name = f"{pack_name}__xsm__{ad_arr[idx]}.zip"
        folder_name = folder_Arr[idx]
        write_html_file(content, ad_type, gg_url, file_name, zip_name, folder_name)

    print("所有文件已生成并已打包成压缩包，且移动到对应的文件夹！")

    # 创建以 pack_name 命名的新文件夹
    os.mkdir(pack_name)
    # 将所有文件夹移动到以 pack_name 命名的新文件夹中
    for folder in folder_Arr:
        shutil.move(folder, os.path.join(pack_name, folder))

    print(f"所有文件夹已移动到 {pack_name} 文件夹中。")