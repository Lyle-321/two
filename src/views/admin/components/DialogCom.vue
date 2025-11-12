<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { updateAdvertisement, uploadFile } from '@/api/Advertisement'

// 对话框可见性
const dialogVisible = ref(false)
// 表单数据
const formModel = reactive({
})



// 选择的文件
const selectedFile = ref(null)
const imgUrl = ref('')
// 打开对话框并回显数据
const openDialog = (row) => {
    // 先清空
  selectedFile.value = null
  // 数据回显
    console.log('回显数据:', row)
    // 使用Object.assign复制数据到reactive对象
    Object.assign(formModel, row)
    imgUrl.value = row.imageUrl
    console.log('回显数据2:', formModel)
  // 显示对话框
  dialogVisible.value = true
  }
  

// 上传的图片URL
const uploadedImgUrl = ref('')
// 文件选择变化时的处理
const handleChange = (UploadFile) => {
  console.log('上传文件:', UploadFile)
  selectedFile.value = UploadFile
  imgUrl.value = URL.createObjectURL(selectedFile.value.raw)
  // const file = new File([selectedFile.value.raw], "image.jpg", { type: selectedFile.value.raw.type });
  uploadedImgUrl.value = UploadFile.raw
}

// 图片上传前的验证
const beforeAvatarUpload = (file) => {
  // 可以在这里添加文件类型、大小等验证
  return true
}

// 提交表单
const handleSubmit = async () => {
  try {
    // 检查是否选择了图片
    if (!uploadedImgUrl.value) {
      ElMessage.warning('请选择要上传的图片')
      return
    }
    // 先上传图片
    const pic = await uploadFile(uploadedImgUrl.value)
    console.log('上传的图片:', pic)
    formModel.imageUrl = pic.data
    
    // 然后更新广告数据
    const res = await updateAdvertisement(formModel)
    console.log(res)
    
    // 显示成功提示
    ElMessage.success('更新成功')
    
    // 触发刷新数据事件，通知父组件刷新列表
    emit('refresh-data')
    
    // 关闭对话框
    handleClose()
  } catch (error) {
    console.error('更新失败:', error)
    ElMessage.error('更新失败，请重试')
  }
  }


// 关闭对话框前的处理
const handleClose = () => {
  // 重置表单
  Object.keys(formModel).forEach(key => {
    formModel[key] = ''
  })
  selectedFile.value = null
  dialogVisible.value = false
}

// 定义事件
const emit = defineEmits(['refreshData'])

defineExpose({
  openDialog
})
</script>

<template>
<el-dialog
    v-model="dialogVisible"
    title="图片编辑"
    width="1000"
    :before-close="handleClose"
  >
     <el-form :model="formModel" label-width="auto" style="max-width: 600px">
    <el-form-item label="首页轮播图位置">
      <el-input v-model="formModel.position" />
    </el-form-item>
    <el-form-item label="标题">
      <el-input v-model="formModel.title" />
    </el-form-item>
    <el-form-item label="图片">
    <el-upload
    class="avatar-uploader"
    :before-upload="beforeAvatarUpload"
    :on-change="handleChange"
    :auto-upload="false"
    :limit="1"
    action=""
    list-type="picture"
  >
     <img v-if="imgUrl" :src="imgUrl" class="avatar" style="cursor: pointer;" />
      <div v-else class="avatar-uploader-icon">选择图片</div>
    </el-upload>
    </el-form-item>
     
  </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.avatar-uploader {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.avatar {
  width: 200px;
  height: 200px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 10px;
}
.avatar-uploader-icon {
  width: 200px;
  height: 200px;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}
.avatar-uploader-icon:hover {
  border-color: #1890ff;
}
</style>

