import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';

const app = express();
const PORT = 3001;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 模拟数据
let records = [
  { id: 1, userId: 1, theme: '党支部三会一课监督', method: '会议监督', datetime: '2024-03-20 14:00', location: '党委会议室', organization: '第一党支部', content: '监督党支部三会一课制度执行情况，确保组织生活规范有序' },
  { id: 2, userId: 1, theme: '工程项目招标监督', method: '监督检查', datetime: '2024-03-19 09:00', location: '招投标中心', organization: '第二党支部', content: '对工程项目招标过程进行监督检查，确保公平公正' },
  { id: 3, userId: 2, theme: '部门经费使用检查', method: '监督检查', datetime: '2024-03-18 15:00', location: '财务部', organization: '第一党支部', content: '检查部门经费使用情况，确保合规合理' },
  { id: 4, userId: 1, theme: '中层干部任前廉政谈话', method: '提醒谈话', datetime: '2024-03-17 10:00', location: '纪委办公室', organization: '纪委机关', content: '对新任中层干部进行任前廉政谈话，筑牢思想防线' },
  { id: 5, userId: 2, theme: '重点项目进度调研', method: '访谈交流', datetime: '2024-03-16 14:00', location: '项目现场', organization: '第三党支部', content: '调研重点项目进展情况，协调解决存在问题' }
];

// 认证中间件（简单模拟）
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ code: 401, message: '未授权访问' });
  }
  next();
};

// 登录接口
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === '123456') {
    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token: 'mock-jwt-token',
        userInfo: {
          id: 1,
          username: 'admin',
          name: '管理员',
          role: 'admin'
        }
      }
    });
  } else {
    res.status(401).json({ code: 401, message: '用户名或密码错误' });
  }
});

// 获取纪实列表
app.get('/api/records', authenticate, (req, res) => {
  const { keyword, method, organization } = req.query;
  
  let filteredRecords = [...records];
  
  // 关键词搜索
  if (keyword) {
    filteredRecords = filteredRecords.filter(record => 
      record.theme.includes(keyword) || record.content.includes(keyword)
    );
  }
  
  // 监督方式筛选
  if (method) {
    filteredRecords = filteredRecords.filter(record => record.method === method);
  }
  
  // 组织机构筛选
  if (organization) {
    filteredRecords = filteredRecords.filter(record => record.organization === organization);
  }
  
  res.json({ code: 200, message: '成功', data: filteredRecords });
});

// 获取单个纪实
app.get('/api/records/:id', authenticate, (req, res) => {
  const record = records.find(r => r.id === parseInt(req.params.id));
  if (!record) {
    return res.status(404).json({ code: 404, message: '记录不存在' });
  }
  res.json({ code: 200, message: '成功', data: record });
});

// 创建纪实
app.post('/api/records', authenticate, (req, res) => {
  const newRecord = {
    id: Math.max(...records.map(r => r.id)) + 1,
    ...req.body,
    datetime: new Date().toISOString().split('T')[0] + ' ' + new Date().toTimeString().split(' ')[0]
  };
  records.push(newRecord);
  res.json({ code: 200, message: '创建成功', data: newRecord });
});

// 更新纪实
app.put('/api/records/:id', authenticate, (req, res) => {
  const index = records.findIndex(r => r.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '记录不存在' });
  }
  records[index] = { ...records[index], ...req.body };
  res.json({ code: 200, message: '更新成功', data: records[index] });
});

// 删除纪实
app.delete('/api/records/:id', authenticate, (req, res) => {
  const index = records.findIndex(r => r.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ code: 404, message: '记录不存在' });
  }
  records.splice(index, 1);
  res.json({ code: 200, message: '删除成功' });
});

// 获取统计信息
app.get('/api/stats', authenticate, (req, res) => {
  const stats = {
    totalRecords: records.length,
    todayRecords: records.filter(r => r.datetime.includes(new Date().toISOString().split('T')[0])).length,
    methodStats: records.reduce((acc, record) => {
      acc[record.method] = (acc[record.method] || 0) + 1;
      return acc;
    }, {})
  };
  res.json({ code: 200, message: '成功', data: stats });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`后端服务器运行在 http://localhost:${PORT}`);
});