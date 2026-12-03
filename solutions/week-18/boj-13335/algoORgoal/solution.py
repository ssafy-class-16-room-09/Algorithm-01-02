from collections import deque

def solution():
    n, w, l = [ int(token) for token in input().split() ]
    truck_weights = deque([ int(token) for token in input().split() ])

    

    answer = solve(n, w, l, truck_weights)
    print(answer)

def solve(n, w, l, truck_weights):
    cars_on_bridge = {}


    time = 0
    total_weight = 0
    

    while len(truck_weights) > 0 or len(cars_on_bridge) > 0:
        if 1 in cars_on_bridge:
            total_weight -= cars_on_bridge[1]
            del(cars_on_bridge[1])
        
        todos = []
        for location, weight in cars_on_bridge.items():
            todos.append([location - 1, weight])
        
        cars_on_bridge = { location: weight for location, weight in todos }
        
        if len(truck_weights) > 0 and total_weight + truck_weights[0] <= l:
            total_weight += truck_weights[0]
            cars_on_bridge[w] = truck_weights[0]
            truck_weights.popleft()

        

        
        time += 1
        
    return time

solution()

# queue 2개를 활용한다
# 1. 다리 위에 있는 차를 diciontary(map)으로
#    - 한번 올려놨을 때 w 
#    - 시간 한번 지날 때 전부 다 1씩 빼줌
#    - 0이 되었을 때 내려감
# 2. 대기 중인 차를 queue로
# 3. 다리 위에 있는 차의 무게 합(올려놓을 때, 내려갈 때 추가)

# 특징: 이전 차가 내려가자마다 바로 올라탈 수 있음 
#      1인 차는 내려 보냄
#      한번 올라탈 때 w가 됌
# 모든 차가 내려가는 시간을 구해야 함

# 1000개의 차가 하나씩 모두 기다렸다가 다리 길이 100을 지나감 => 100_000 O(nw)
