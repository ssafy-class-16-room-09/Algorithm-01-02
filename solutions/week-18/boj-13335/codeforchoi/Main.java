import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int w = Integer.parseInt(st.nextToken());
        int L = Integer.parseInt(st.nextToken());

        int[] trucks = new int[n];
        st = new StringTokenizer(br.readLine());
        for(int i = 0; i < n; i++) {
            trucks[i] = Integer.parseInt(st.nextToken());
        }

        Queue<Integer> q = new ArrayDeque<>();
        // 큐에 다리 길이 초기화
        for(int i = 0; i < w; i++) {
            q.offer(0);
        }

        int index = 0;
        int totalWeight = 0;
        int time = 0;

        while(index < n || totalWeight != 0) {
            time++;
            totalWeight -= q.poll();

            // 다음 트럭이 다리에 올라갈 수 있는 경우
            if(index < n && totalWeight + trucks[index] <= L) {
                int weight = trucks[index++];
                q.offer(weight);
                totalWeight += weight;
            } else {
                q.offer(0);
            }
        }

        System.out.println(time);
    }
}