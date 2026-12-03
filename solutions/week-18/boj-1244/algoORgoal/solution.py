



def solution():
    switch_count = int(input())
    switches = [ 0 ] + [ int(i) for i in input().split() ]
    
    student_count = int(input())
    students = [ [ int(token) for token in input().split() ]  for i in range(student_count)]
    
    

    answer = solve(switch_count, switches, student_count, students)
    
    for i in range(1, switch_count + 1):
        if i == switch_count:
            print(switches[i], end = "\n")
        elif i % 20 == 0:
            print(switches[i], end = "\n")
        else:
            print(switches[i], end = " ")
        

def solve(switch_count, switches, student_count, students):
    for gender, number in students:
        # 남자
        if gender == 1:
            for i in range(number, switch_count + 1, number):
                switches[i] ^= 1
        # 여자
        else:
            left = number
            right = number
            while 1 <= left <= switch_count and 1 <= right <= switch_count and switches[left] == switches[right]:
                if left == right:
                    switches[left] ^= 1
                else:
                    switches[left] ^= 1
                    switches[right] ^= 1
                
                left -= 1
                right += 1
        

    
    return switches 



solution()

# 스위치 개수 <= 100 => 1과 0으로 구성
# 학생 => 남자 1, 여자 2, 받은 번호 주어짐
# 남자 => 받은 수의 배수 전부 다 전환 O(n)
# 여자 => 좌우 대칭일 때까지 전환 O(n)

# m: 학생 수, n: 스위치 개수
# O(mn) (m <= 100, n <= 100)

# 최종 상태 출력 방법
# 한 줄에 20개씩 출력

# 스위치 번호는 1부터 시작 => 

'''
22
0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0
1
1 3
'''