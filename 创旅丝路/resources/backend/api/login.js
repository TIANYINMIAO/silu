function loginApi(data) {
  return $axios({
    'url': '/users/login',
    'method': 'post',
    data
  })
}

function logoutApi(){
  return $axios({
    'url': '/users/logout',
    'method': 'post',
  })
}

function login2Api(data) {
  return $axios({
    'url': '/admins/login',
    'method': 'post',
    data
  })
}

function logout2Api(){
  return $axios({
    'url': '/admins/logout',
    'method': 'post',
  })
}
