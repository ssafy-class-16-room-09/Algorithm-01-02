import java.io.*;
import java.util.*;

public class Main {

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st;
        StringBuilder sb = new StringBuilder();

        st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()); // 트럭 수
        int w = Integer.parseInt(st.nextToken()); // 다리 길이
        int L = Integer.parseInt(st.nextToken()); // 다리 최대 하중

        int[] arr = new int[n]; //트럭 무게들
        st = new StringTokenizer(br.readLine());
        for(int i=0; i<n; i++){
            arr[i] = Integer.parseInt(st.nextToken());
        }

        Deque<Integer> queue = new ArrayDeque<>();

        int idx = 0;     // 진입할 트럭 인덱스
        int weight = 0;  // 다리 위 총 무게
        int time = 0;    // 시간

        for(int i=0; i<w; i++){
            queue.offer(0);
        }

        while(idx < n || weight > 0){
            time++;

            int out = queue.poll();
            weight = weight - out;

            if((idx < n) && (L - weight >= arr[idx])) {
                queue.offer(arr[idx]);
                weight = weight + arr[idx];
                idx++;
            }
            else queue.offer(0);
        }

        System.out.print(time);
    }
}