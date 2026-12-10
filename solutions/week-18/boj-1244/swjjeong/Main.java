import java.io.*;
import java.util.*;

public class Main {

    static int N;
    static int[] switches;

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st;
        StringBuilder sb = new StringBuilder();

        N = Integer.parseInt(br.readLine()); //스위치 개수
        switches = new int[N+1];
        st = new StringTokenizer(br.readLine());
        for(int i=1; i<=N; i++){
            switches[i] = Integer.parseInt(st.nextToken());
        }

        int studentCnt = Integer.parseInt(br.readLine());

        for(int i=0; i<studentCnt; i++){
            st = new StringTokenizer(br.readLine());
            int gender = Integer.parseInt(st.nextToken());
            int num = Integer.parseInt(st.nextToken());

            if(gender == 1) man(num);
            else woman(num);
        }

        for(int i=1; i<=N; i++){
            System.out.print(switches[i] + " ");
            if(i % 20 == 0) System.out.println();
        }
    }

    public static void man(int n){
        for(int i=1; i<=N; i++){
            if((i % n) == 0) {
                switches[i] = (switches[i] + 1) %2;
            }
        }
    }

    public static void woman(int n){
        switches[n] = (switches[n] + 1) %2;

        for(int i=1; i<=Math.min(n-1, N-n); i++){
            if(switches[n-i] == switches[n+i]) {
                switches[n-i] =  (switches[n-i] + 1) %2;
                switches[n+i] =  (switches[n+i] + 1) %2;
            }
            else break;
        }
    }
}