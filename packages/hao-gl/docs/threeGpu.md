# hao-gl库添加ThreejsGPU模式

## 背景

请你通读@packages\hao-gl\src目录下的代码，这本来是一个封装WebGL渲染库Mesh等对象生成的库，目的是为了后续能够将渲染库从threejs改为babylonjs等。
因此，抽象了一层@packages\hao-gl\src\core\base下的接口。
目前只完成了threejs的封装。

## 需求

- 现在GLType添加了一种新的类型是ThreejsGPU,但是threejs的WebGpurenderer，使用的是新的接口，之前的import xxx from 'three'可能要改成import xxx from 'three/webgpu'。
- 同时之前实现的一些自定义材质如PavingBasicMaterial，也需要替换为WGSL。threejs出了一个tsl，他可以自动转为glsl或者wgsl。
- 目前的想法是在@packages\hao-gl\src\core\three目录下添加了个gpu的目录，同时进行部分修改，但是这样会出现很多重复的代码，你帮我想想有没有更好的方式。
- 目前的gpu实现也没用实现完，如果你有更好的做法使用新做法实现，没用则按照目前的方式实现

## 注意事项

- 代码生成规范要使用项目下的规范
- 代码生成完后,需要能够打包
- 更新下@packages\hao-gl\stage目录下的路由结构，使得能够预览GL模式和GPU模式的效果，你顺便在生成测试用例给我看到效果。
